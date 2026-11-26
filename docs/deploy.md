# Deploying, and cutting the domain over

Written for whoever does the deploy. It assumes you can edit DNS and have admin
on the hosting account, and nothing else.

For origin precedence, required production configuration and preview headers,
see [Build environments](build-environment.md). Set the approved production origin and hostname before using the cutover
commands below; no business domain is inferred from the brand Kyrgyzland.

## What the build produces

`pnpm build` writes `dist/`, which is the whole site: static HTML, hashed
assets, and two files the host reads rather than serves.

| File              | Written by                       | From                    |
| ----------------- | -------------------------------- | ----------------------- |
| `dist/_redirects` | `src/integrations/redirects.mjs` | `docs/redirects.csv`    |
| `dist/_headers`   | same                             | the policy in that file |

Both use the Netlify format, which Cloudflare Pages also implements, so the same
build deploys to either host unchanged. **Neither file is in `public/`** — they
are generated, and editing them by hand lasts until the next build.

## Host settings

Either host, same answers:

| Setting           | Value                      |
| ----------------- | -------------------------- |
| Build command     | `pnpm build`               |
| Output directory  | `dist`                     |
| Node version      | 24                         |
| Production branch | `main`                     |
| Deploy previews   | on, for every pull request |

### Environment variables

| Variable                                               | Production                     | Previews                      | Why                                                                                                                                   |
| ------------------------------------------------------ | ------------------------------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                                             | Required approved HTTPS origin | Ignored; uses deployment URL  | Resolved at build time for canonical, hreflang, Open Graph and sitemap URLs. Production rejects missing or placeholder configuration. |
| `PUBLIC_ENQUIRY_ENDPOINT`                              | usually unset on Netlify       | test-only compatible endpoint | Netlify Forms is the default. Set this only to replace it with a verified compatible POST handler. See enquiry-setup.md.              |
| `PUBLIC_ANALYTICS_PROVIDER`                            | `plausible` or `umami`         | leave unset                   | Analytics off on previews; no point counting ourselves.                                                                               |
| `PUBLIC_ANALYTICS_SRC`                                 | the provider script URL        | —                             | Also widens the CSP to that origin, and only that origin.                                                                             |
| `PUBLIC_ANALYTICS_DOMAIN` / `PUBLIC_ANALYTICS_SITE_ID` | per provider                   | —                             | See `docs/analytics.md`.                                                                                                              |
| `PUBLIC_GSC_VERIFICATION`                              | the Search Console token       | leave unset                   | Emits the verification meta tag.                                                                                                      |

Set production `SITE_URL` in the host build environment; `netlify.toml` supplies
no business domain. Netlify supplies `CONTEXT` and deployment URLs. Other hosts
must set those variables explicitly; see [Build environments](build-environment.md).
The exact pnpm version comes from `package.json#packageManager`.

On Netlify, enable **Forms → Form detection** before the production deploy and
add an email or webhook notification for `tour-enquiry`. The deploy contains the
static form definition, but dashboard detection and notifications are host
settings and are not stored in this repository.

### Previews must not be indexed

The build generates `X-Robots-Tag: noindex, nofollow` in `dist/_headers` for
`CONTEXT=deploy-preview` and `CONTEXT=branch-deploy`. Production has no blanket
preview noindex header. A `robots.txt` alone is not enough: a page can be indexed from an
external link without ever being crawled.

On Cloudflare Pages, set the same build context and deployment URL variables
to generate the preview policy. Verify actual HTTP headers on either host after
a separately authorized deployment; local artifact tests do not prove host behavior.

## Headers

`_headers` sets these on every response:

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy:   default-src 'none'; … (see below)
X-Frame-Options:           DENY
X-Content-Type-Options:    nosniff
Referrer-Policy:           strict-origin-when-cross-origin
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Permissions-Policy:        camera=(), geolocation=(), microphone=(), payment=(), …
```

**HSTS with `preload` is close to irreversible.** Two years of `max-age`, and
once the domain is on the browser preload list, removing it takes months. Do not
enable it until HTTPS is confirmed working on the apex _and_ every subdomain —
that is what `includeSubDomains` commits you to. If in doubt, ship
`max-age=300` for a week first, confirm nothing broke, then raise it.

### The CSP

```
default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self';
form-action 'self' https:; frame-ancestors 'none'; base-uri 'none';
object-src 'none'; manifest-src 'self'; upgrade-insecure-requests
```

It can afford to be this strict because the site loads nothing from anywhere
else — no font CDN, no analytics unless configured, no embedded video, no map
iframe. When analytics is configured, the integration adds that one origin to
`script-src` and `connect-src` and nothing else.

`style-src` needs `'unsafe-inline'` and there is no way around it: the
stylesheet is inlined deliberately for performance. `script-src` does **not**
have it, and should not get it — every island is a separate `<script>` the host
can hash. If a script stops running under this policy, hash it; do not loosen
the directive.

`form-action 'self' https:` is wide on purpose: the enquiry endpoint is a
third-party form service set by environment variable, and the CSP cannot know
its origin at build time. Narrow it to that exact origin once it is chosen.

## Compression and caching

Both hosts negotiate Brotli automatically for text responses; there is nothing
to configure and nothing to commit. Verify after cutover:

```sh
curl -sI -H 'Accept-Encoding: br' ${SITE_URL}/ | grep -i content-encoding
# content-encoding: br
```

Cache policy, from `_headers`:

| Path                           | `Cache-Control`               | Why                                                                                                                           |
| ------------------------------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `/_astro/*`                    | `max-age=31536000, immutable` | Content-hashed. A change is a new URL.                                                                                        |
| `/fonts/*`                     | `max-age=31536000, immutable` | Not hashed, but only replaced by re-running the subsetter.                                                                    |
| `/media/*`                     | `max-age=2592000`             | Film encodings; large and stable.                                                                                             |
| HTML                           | `max-age=0, must-revalidate`  | A static site's appeal is that a deploy is instant. A long HTML TTL takes that away and leaves readers on yesterday's prices. |
| `/llms.txt`, `/api/tours.json` | `max-age=3600`                | Change with the catalogue.                                                                                                    |

## DNS cutover

`SITE_URL` is the approved HTTPS origin. Set `PRODUCTION_HOST` to its hostname
(without scheme or path) and use the actual project hostname assigned by the
host. Neither the legal name nor the production domain follows from the public
brand Kyrgyzland. Do not execute these commands until those values are approved.

The old site is Drupal 7 on its own hosting. The new one is static. Do the
cutover in this order; each step is reversible until the last.

### Before you touch DNS

1. Deploy to the host and confirm the site works on its own domain
   (`<assigned-project>.pages.dev` or `.netlify.app`).
2. Run the checks against that URL: `pnpm check:redirects`, `pnpm check:seo`,
   `pnpm check:a11y <url>`, `node scripts/check-launch.mjs`.
3. **Lower the TTL on the existing records to 300 seconds and wait for the old
   TTL to expire.** If the current TTL is 24 hours, do this a day ahead. This is
   the step that makes a rollback take five minutes instead of a day, and it is
   the one people skip.
4. Add the domain to the host and let it issue a certificate. Both hosts do this
   automatically once the records point at them, so on a first cutover you will
   briefly serve the new site over an untrusted certificate. Where the host
   supports pre-validation by a `TXT` record, use it and the gap disappears.

### The records

Replace the existing `A`/`AAAA`/`CNAME` for the apex and `www`. Keep everything
else — **MX, SPF, DKIM and DMARC are not part of this and must not be touched**;
deleting them takes the company's email down, which is a worse outage than a
website.

**Cloudflare Pages** (domain on Cloudflare DNS):

| Type  | Name  | Value                          | Proxy   | TTL  |
| ----- | ----- | ------------------------------ | ------- | ---- |
| CNAME | `@`   | `<assigned-project>.pages.dev` | Proxied | Auto |
| CNAME | `www` | `<assigned-project>.pages.dev` | Proxied | Auto |

Cloudflare flattens the apex CNAME, so no `A` record is needed. If DNS stays
elsewhere, use the `A`/`AAAA` values the Pages dashboard shows for a custom
domain.

**Netlify:**

| Type  | Name  | Value                     | TTL |
| ----- | ----- | ------------------------- | --- |
| A     | `@`   | `75.2.60.5`               | 300 |
| CNAME | `www` | `<site-name>.netlify.app` | 300 |

Netlify's apex address has changed before. **Take it from the dashboard on the
day rather than from this table** — this row is here to show the shape, not to
be copied.

Pick one canonical host and redirect the other. The site is built for the apex,
so `www` redirects to it; both hosts do this from the domain settings.

### After the records change

```sh
dig +short ${PRODUCTION_HOST}
dig +short www.${PRODUCTION_HOST}

curl -sI ${SITE_URL}/ | head -1
curl -sI http://${PRODUCTION_HOST}/ | head -1            # must be a 301 to https
curl -sI https://www.${PRODUCTION_HOST}/ | head -1       # must be a 301 to the apex
curl -sI ${SITE_URL}/ | grep -i strict-transport-security

# Spot-check redirects on the live origin, one hop each:
curl -sI ${SITE_URL}/en/tours/aksuu-traverse | head -2
curl -sI ${SITE_URL}/ru/catalog/trekking | head -2
curl -sI ${SITE_URL}/en/gallery | head -2
```

Then, in Search Console: confirm the domain property, submit
`${SITE_URL}/sitemap-index.xml`, and use _URL Inspection_ on two or
three of the redirected old URLs to confirm Google sees the 301.

Keep the old hosting running for **at least 90 days**. The redirects are on the
new host, so the old server is not doing the work — but if the cutover has to be
reversed, it has to be there to go back to.

## Rollback

Decide up front what would make you roll back. Reasonable triggers: the site is
down, the enquiry form is broken, or a significant share of old URLs are 404ing.
A visual complaint is not a rollback.

**Rolling back the deploy, not the domain** — first resort, about a minute, and
covers almost everything:

- Netlify: _Deploys → the last good one → Publish deploy_.
- Cloudflare Pages: _Deployments → the last good one → Rollback_.

This is instant, needs no DNS change, and no cache anywhere has to expire.

**Rolling back the domain** — only if the new host itself is the problem:

1. Point the apex and `www` back at the old server's records. You wrote them
   down before changing them; if you did not, they are in the DNS provider's
   audit log.
2. With TTL at 300 seconds, most resolvers follow within five minutes.
3. **HSTS does not roll back.** Every browser that has seen the header will
   refuse plain HTTP for the full `max-age`, so the old server must serve valid
   HTTPS on the same domain or those visitors see a certificate error and no way
   past it. This is the reason to start with a short `max-age` and raise it only
   once the cutover has held for a week.

Write the old records here before the cutover, so the rollback does not depend
on somebody's memory:

```
# apex  A/AAAA/CNAME  ->  ____________________
# www   CNAME         ->  ____________________
# captured on ____________  by ____________
```

## Regenerating the redirect map

`docs/redirects.csv` is generated from a crawl of the live old site, not written
by hand. If the old site changes before cutover, or a 404 shows up in Search
Console afterwards, re-crawl rather than adding a row:

1. Crawl `kyrgyzland.com` for every URL that returns 200.
2. Map each to its new equivalent. Anything with no equivalent goes to the
   nearest relevant category or destination page — **never to the homepage**,
   which tells a reader nothing and tells Google the page is gone.
3. Rebuild and run `pnpm check:redirects`.

The checker asserts every row reaches a 200 in **exactly one hop**, and that no
rule shadows a page that exists in the build. Both failure modes have been
deliberately triggered to confirm it catches them.

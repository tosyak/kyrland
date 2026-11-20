# Launch checklist

Run `node scripts/check-launch.mjs` for the current state of everything on this
page that a machine can judge. It prints PASS, FAIL, WARN or MANUAL per item and
does not gate CI, because several items are business facts that stay false until
somebody decides them — and a permanently red check is a check nobody reads.

Status below is as of the last pass. **Five items block launch and four of the
five need a decision from the family, not from code.**

---

## 1. Tour publication is approved; prices and departures are truthful

All 62 current EN/RU tour records remain drafts pending editorial approval.
An approved route may be published with “Price on request”: no fixed amount,
price table or minimum number of scheduled departures is required. Confirmed
commercial data still follows [commercial-data.md](commercial-data.md).

Owner review must cover the route's own itinerary, inclusions, logistics,
claims and relevant safety/legal dependencies. A successful build or translation
does not grant approval. See [the editor note](publication-and-languages.md).
`check-launch` checks the public feed's publication state, missing-price safety
and the UTC cutoff for any published departures. Empty schedules are valid.

Hero image and alt-text checks remain in place. Photo rights and suitability
still require editorial confirmation.

## 2. Every page exists in all four locales, or falls back deliberately and says so

**PASS.** 107 routes, and 163 deliberate English-first gaps, each with a
localised index that renders a notice saying so.

Deliberate, with the reason:

| Section                            | Locales        | Why                                                                       |
| ---------------------------------- | -------------- | ------------------------------------------------------------------------- |
| Destination detail                 | en, partial ru | Written in English first; `/destinations/` exists in all four and says so |
| Practical, comparison, film detail | en             | Actual translations only; labelled English fallback                       |
| Tour category and detail           | en, ru         | Tour content exists in English and Russian only                           |
| `/content-check/`, `/styleguide/`  | en             | Editorial tools, noindex                                                  |
| `/404`, `/500`                     | one page       | One error page for the whole site                                         |

`scripts/check-launch.mjs` holds that list. A gap that is **not** on it is
reported as a failure, so an accidental omission cannot hide among the
deliberate ones.

_Still open:_ the 31 tours are untranslated into German and French, so
`/de/tours/` and `/fr/tours/` are empty and `noindex`. Logged in
`docs/content-todo.md`.

## 3. The configured inquiry handler accepts and delivers messages

Frontend validation, native POST, Back/retry and language context have local
regression coverage. Real handler, recipient and delivery are still unverified.
No handler means direct approved contacts, or the honest unavailable state if
none exist. Do not promise an autoresponder without a confirmed contract.
See [enquiry setup](enquiry-setup.md) for the required live verification.

## 4. Contact details, company registration and office hours are correct

**BLOCKED, and deliberately empty.** The `company` collection has every field
optional and nothing filled in, so the contact and about pages render a "details
are being added" state and the `TravelAgency`/`LocalBusiness` JSON-LD is not
emitted at all.

That is a choice, not an oversight: an invented registration number on a real
trading company is a fabricated business record, and search engines would index
and display it.

_Needs, from the family:_ legal name, registration number, registered address,
office address in Tamga, phone with country code, email, opening hours with UTC
offset, and the WhatsApp and Telegram handles. The moment those land in
`src/content/company/`, every dependent block appears on its own.

## 5. Search Console and analytics verified; sitemap submitted

**BLOCKED on accounts.** `PUBLIC_GSC_VERIFICATION` and the analytics variables
are unset, so no verification tag and no tracking script are emitted — which is
the correct behaviour for an unconfigured build, not a bug.

_Needs:_

1. Verify the domain in Search Console, set `PUBLIC_GSC_VERIFICATION`, redeploy.
2. Submit `${SITE_URL}/sitemap-index.xml`.
3. Add four URL-prefix properties — `/`, `/ru/`, `/de/`, `/fr/` — so the
   languages can be read apart. `docs/analytics.md` explains why that matters.
4. Choose Plausible or Umami and set the three variables.

## 6. All structured data validates in Google's Rich Results test

**Parses locally, MANUAL beyond that.** 632 JSON-LD blocks across 269 pages, 13
types, all valid JSON. The Rich Results test needs a public URL, so it runs
after cutover.

Check one page of each shape: a tour (`TouristTrip`), a destination (`Place` +
`TouristDestination`), a practical page (`Article` + `FAQPage`), a guide
(`Person` with `hasCredential`), the guesthouse (`LodgingBusiness`), and the
homepage (the organisation graph).

An approved tour with price on request legitimately omits `Offer`. Fixed-price
Offers require verified pricing; availability requires separately verified
upcoming departures. This is not a reason to block publication of the route.

## 7. 404 works; robots.txt is right; no staging URLs, no placeholder text, no TODO

**PASS**, all four.

- `/404.html` renders with links out and a search entry point.
- `robots.txt` allows crawling, names the sitemap, has no blanket `Disallow`,
  and names every AI crawler explicitly.
- No `TODO`, `FIXME`, `lorem ipsum`, `coming soon`, `TBD`, or staging host in
  any of the 269 built pages.
- No `https://example.com` in the output **when `SITE_URL` is set**. It is set
  per context in `netlify.toml`; if it were ever missed, every canonical,
  hreflang and sitemap URL would point at a domain we do not own, and this check
  is what catches that.

## 8. docs/content-todo.md is empty, or every remaining item is deliberate

**WARN — three open items, all deliberate and all recorded:**

1. **Locales with no content are `noindex`** — `/de/tours/`, `/fr/tours/`, the
   and the untranslated guesthouse. Each
   flips itself back when content lands.
2. **Destination source dates.** `dateModified` comes from the newest source
   retrieval date; destinations whose sources carry no date emit no date.
3. **Comparison pages need re-checking each spring.** All four carry
   `lastChecked: 2026-02-18`, and the pass-opening dates describe a normal year.

## 9. Someone who is not us has clicked through the whole site on a phone

**NOT DONE, and the most valuable item on this list.** Everything above is a
machine agreeing with another machine.

Worth watching specifically: can they find a price (they cannot — see item 1,
and their reaction to that is the most useful thing you will learn); does the
enquiry form feel like work; is the difference between a tour and a destination
obvious; do the German and French pages feel abandoned where they fall back to
English.

---

## Decisions needed from a human

| #   | Decision                                                                         | Blocks launch                                                  |
| --- | -------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| 1   | Editorial approval of each tour and its relevant claims                          | **Yes** — drafts cannot be promoted; fixed prices are optional |
| 2   | Company registration, address, phone, email, hours                               | **Yes** — contact page and business JSON-LD are empty          |
| 3   | Which form provider, and the endpoint                                            | **Yes** — the enquiry is the conversion                        |
| 4   | Plausible or Umami; Search Console account                                       | No, but launch blind without it                                |
| 5   | Do day trips need fixed departures, or do they run on request?                   | No — changes the shape of item 1                               |
| 6   | Journal and RSS removed in all locales; legacy news redirects retired            | Resolved                                                       |
| 7   | Confirm the production domain; configure its approved HTTPS origin as `SITE_URL` | **Yes** — `SITE_URL`, DNS and Search Console all depend on it  |
| 8   | HSTS `max-age`: start at 300 s and raise, or ship two years immediately?         | No — but it is close to irreversible, see `docs/deploy.md`     |

## Before you touch DNS

The order matters and the cutover is in `docs/deploy.md`. The step people skip:
**lower the DNS TTL to 300 seconds a day in advance.** It is what makes a
rollback take five minutes instead of a day.

```sh
pnpm build                      # SITE_URL set for the target environment
pnpm check:seo                  # crawler, hreflang, canonicals
pnpm check:redirects            # 290 old URLs, one hop each
pnpm check:a11y <url>           # axe, every template and locale, fixed light colour scheme
pnpm check:lighthouse           # budgets
node scripts/check-launch.mjs   # this checklist
```

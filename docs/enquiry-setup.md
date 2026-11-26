# Enquiry setup and native POST contract

The site is static and the repository is configured for Netlify. The form uses
Netlify Forms by default, with no client-side API call or public recipient
address. `PUBLIC_ENQUIRY_ENDPOINT` is an optional override for a separately
verified compatible handler. Do not send a real inquiry as part of local tests.

## Contact states and configuration

| State                                | Visitor sees                                                             |
| ------------------------------------ | ------------------------------------------------------------------------ |
| Netlify, no endpoint override        | Native POST form handled by Netlify Forms, plus confirmed contacts       |
| `PUBLIC_ENQUIRY_ENDPOINT` configured | The same form posts to the verified external handler                     |
| Non-Netlify host, no override        | Form remains visible for review; submissions require compatible handling |

On Netlify, enable **Forms → Form detection**, redeploy, and add a submission
notification for the `tour-enquiry` form. Netlify stores verified submissions in
the Forms dashboard; notifications require separate dashboard configuration.

To replace Netlify Forms, set `PUBLIC_ENQUIRY_ENDPOINT` in the build environment
or Astro `.env`. It must be an HTTPS URL or a same-origin absolute path to a real
POST handler. HTTP loopback URLs are accepted only for local testing. Credentials
in the URL and fragments are rejected. A static Astro page is not itself a POST
handler.

Only confirmed **public** `email`, `phone`, `whatsapp` and/or `telegram` values
in `src/content/company/ala-too-guides.md` may be published. The current phone,
email, WhatsApp number and Telegram username were supplied directly for
publication.
Keep any private recipient mailbox, provider secrets and routing rules in host
configuration, never in `PUBLIC_*`, HTML or JavaScript.

Production `SITE_URL`/`CONTEXT` use the separate process-environment rules in
[build-environment.md](build-environment.md). `PUBLIC_STATIC_MAP_URL` remains
optional and unrelated to form delivery. Rebuild after changing configuration.

## What the existing handler contract must accept

The browser sends `application/x-www-form-urlencoded` by native POST to `action`.
There is no fetch/CORS dependency, iframe, new provider or form framework.

| Field             | Contract                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `name`            | Required, nonblank; international and single-character names allowed                                                   |
| `email`           | Required email reply address; browser `type=email` validation                                                          |
| `tour`            | Existing content slug or empty for undecided; validate against available tours, including the currently offered drafts |
| `when`            | Optional free text                                                                                                     |
| `travellers`      | Required integer, 1–30, `step=1`; retains existing range, now enforced consistently                                    |
| `country`         | Optional free text                                                                                                     |
| `channel`         | `email` only                                                                                                           |
| `message`         | Optional; if entered, at least 10 characters, matching the prior client rule                                           |
| `locale`          | `en`, `ru`, `de` or `fr`                                                                                               |
| `source_page`     | Localized contact pathname only, no query or personal data                                                             |
| `form-name`       | `tour-enquiry`; submitted only in the default Netlify Forms mode                                                       |
| `_redirect`       | Absolute localized `/contact/thank-you/` URL; submitted only to an endpoint override                                   |
| `company_website` | Honeypot, must be empty                                                                                                |
| `started_at`      | Client timestamp in milliseconds; **empty is valid for no-JavaScript visitors**                                        |

Netlify reads the static `data-netlify` form definition and uses the localized
`action` path as the success page. An endpoint override must support the exact
contract above. If it needs authentication, other field names or a different
redirect mechanism, adapt and test that contract explicitly.

The form offers email replies only because this contract collects no messenger
identifier. WhatsApp/Telegram reply radio buttons have been removed. Confirmed
company messenger links remain separate direct contact methods. Do not reintroduce
form options until the handler can retain an international phone number or a usable
Telegram identifier and those fields have accessible conditional validation plus
a functional no-JavaScript fallback.

The 1–30 traveler range and optional-message minimum are retained technical rules,
**not newly verified business limits**. The company must confirm the maximum group
size and whether the message minimum is useful before release.

## Validation, errors and retry

Native browser validation remains enabled with or without JavaScript. With JS,
inline errors and a summary supplement it; the browser focuses the first invalid
field. Existing hint IDs are preserved when adding/removing errors. The localized
summary is reset on each attempt. Browser constraint messages may use the browser's
language. The three-second client timing hint is not evidence that a visitor is a
bot and is not security protection.

Once a valid submission starts, the button and a separate in-flight guard prevent
a second user submission. `pageshow` restores the original button, icon and state
on browser Back, including BFCache, without clearing entered values. No names,
addresses or message text are written to URL parameters or browser storage.

Any external endpoint override must:

- Revalidate all fields independently, including integer/range rules, locale,
  channel and tour allowlists; trim/reject blank names and validate email.
- Bound payload sizes, escape submitted text in notifications and responses, and
  restrict `_redirect` to approved origins and localized confirmation paths.
- Apply server-side abuse/rate controls. Honeypot/timestamp values are untrusted;
  empty timestamps must not exclude legitimate no-JS visitors. A quick submission
  may be autofill, not spam. Client timestamps cannot prove elapsed time.
- On actual acceptance, return a browser response or `303 See Other` to the allowed
  `_redirect`. Do not return a success redirect when validation or delivery setup
  fails. Confirm provider-specific redirect behavior before enabling the endpoint.
- On validation failure, provide accessible field errors and a way to correct or
  return. On temporary errors, show a clear error page with instructions to use
  browser Back and retry; do not erase entered values or echo them into URLs.
- Provide acceptance/delivery tracking and server-side deduplication. During the
  local abrupt-connection test Chrome retried a native POST automatically; the
  frontend guard prevents user double-submission, not transport retries. If a
  connection fails after acceptance, tell the visitor how to check status before
  resending. Exactly-once processing requires handler support and is unverified.

Native navigation means this page cannot inspect the response or catch network
failures as fetch would. An error page/browser error is followed by Back and
retry. Netlify or the override handler owns acceptance acknowledgement.

## Acceptance is not delivery

`/contact/thank-you/` is public static HTML and can be opened directly. Its wording
therefore explains that arrival alone does not confirm acceptance or delivery.
It no longer asserts that the company received the request or promises an
unconfigured autoresponder. Only an actual handler response can establish
acceptance; only the handler/team can confirm delivery and response.

`enquiry_submitted` is an attempted native submission.
`enquiry_confirmation_viewed` is a page view, replacing the misleading
`enquiry_completed` event. Neither is a delivery conversion. See
[analytics.md](analytics.md). Do not infer mailbox receipt from either event.

## Tour context and no-JavaScript behavior

With JavaScript, `?tour=` is matched against generated content options; unknown
values are ignored. A changed selection updates all contact-page language links.
Only the validated `tour` parameter is copied; all other parameters and fragments
are omitted. Available translations are preferred; missing translations use
English trip names with an explicit explanation and `lang=en` on those options.

Without JavaScript, the native select and POST still work. Static HTML cannot read
the incoming query: a visible `<noscript>` note asks visitors to select the trip
manually, including after changing language. This is a documented fallback, not a
claim of automatic no-JS query preservation. Native Back may restore values as
supported by the browser; the frontend does not persist personal data itself.

## Local verification only

Use an isolated source copy to keep local fixture builds out of production:

```sh
PUBLIC_ENQUIRY_ENDPOINT=/mock-enquiry SITE_URL=http://127.0.0.1:4350 pnpm run build
pnpm run check:enquiry -- /path/to/fixture/dist /path/to/test-evidence
```

The test serves static files and a mock POST handler on loopback port 4350. It
refuses to submit if the form action is not that exact local mock. It uses Chrome
(`CHROME_PATH` if needed) and the existing Lighthouse-installed puppeteer-core;
no dependencies are downloaded and external DNS is blocked. The mock never sends
messages. Its success/error responses are simulations, not provider verification.

Coverage: required/invalid inputs, traveler boundaries/fractions, email-only reply
contract, hint restoration, stale summary, native POST, repeated submission,
303/400/503/connection drop, actual BFCache Back and retry, validated tour context,
all contact languages, keyboard order, mobile form reflow, axe on the changed
form, and functional native validation/submission with JavaScript disabled.

Also build without an endpoint override and verify that the generated form has
`name="tour-enquiry"`, `data-netlify="true"`, the honeypot declaration and the
localized success action.

Before release, enable Netlify form detection, configure a notification recipient,
set the approved production origin, confirm the group/message limits and perform
one authorized end-to-end submission. The repository can activate collection,
but only the host dashboard can prove detection, notification and delivery.

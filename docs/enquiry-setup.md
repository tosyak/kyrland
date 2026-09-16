# Enquiry form setup

The site is static, so the form posts to a third-party endpoint. Nothing about
the form assumes a particular provider — Formspree, Web3Forms, Netlify Forms,
Basin or your own handler all accept a plain POST — so swapping one for another
is an environment variable, not a code change.

Until `PUBLIC_ENQUIRY_ENDPOINT` is set, the contact page says the form is not
connected and asks people to write directly. **It does not render a form that
silently goes nowhere.**

---

## 1. Environment variables

Put these in `.env` locally and in your host's environment settings for the
build. All are read at build time, so **the site must be rebuilt after changing
them**.

| Variable                  | Required    | What it does                                                                                                                                                                      |
| ------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_ENQUIRY_ENDPOINT` | yes         | Where the form POSTs. Without it the form does not render.                                                                                                                        |
| `PUBLIC_STATIC_MAP_URL`   | no          | Static-map template for the contact page. `{lat}`, `{lng}`, `{zoom}`, `{w}` and `{h}` are substituted. Without it the page draws its own locator diagram, which costs no request. |
| `SITE_URL`                | for deploys | Canonical origin for canonical tags, hreflang and both sitemaps.                                                                                                                  |

```bash
# .env
PUBLIC_ENQUIRY_ENDPOINT=https://api.web3forms.com/submit
PUBLIC_STATIC_MAP_URL=https://maps.geoapify.com/v1/staticmap?style=osm-carto&width={w}&height={h}&center=lonlat:{lng},{lat}&zoom={zoom}&marker=lonlat:{lng},{lat};color:%23d08b2c&apiKey=YOUR_KEY
```

`.env` is gitignored. Do not commit a key.

## 2. What the form sends

Every submission is `application/x-www-form-urlencoded` with these names:

| Field             | Always sent | Notes                                                                      |
| ----------------- | ----------- | -------------------------------------------------------------------------- |
| `name`            | yes         | Required, validated both sides.                                            |
| `email`           | yes         | Required, validated both sides.                                            |
| `tour`            | yes         | Tour slug, or empty for "not sure yet".                                    |
| `when`            | yes         | Free text — a date range or just a month.                                  |
| `travellers`      | yes         | Number, 1–30.                                                              |
| `country`         | yes         | Free text.                                                                 |
| `channel`         | yes         | `email`, `whatsapp` or `telegram` — how they want the reply.               |
| `message`         | yes         | Free text, may be empty.                                                   |
| `locale`          | yes         | `en`, `ru`, `de` or `fr`. **Use this to pick the autoresponder language.** |
| `source_page`     | yes         | Path the enquiry came from.                                                |
| `_redirect`       | yes         | Where to send the browser afterwards — the localised thank-you page.       |
| `company_website` | yes         | **Honeypot. Must be empty.** Reject the submission if it has any value.    |
| `started_at`      | yes         | Millisecond timestamp of when the form was rendered.                       |

Some providers use a different name for the redirect (`_next` on Web3Forms,
`_redirect` on Basin). If yours differs, change the one hidden input in
`src/components/EnquiryForm.astro` rather than anything else.

## 3. Spam handling

**There is no CAPTCHA and there should not be one.** A CAPTCHA is a tax on every
honest visitor to stop a problem two hidden fields stop nearly as well, and on
this site the form _is_ the conversion.

Two checks, both applied in the browser and both of which **your endpoint should
re-apply**, because anything client-side can be skipped by a bot posting
directly:

1. **Honeypot.** `company_website` is invisible and not focusable. A human never
   fills it. If it arrives non-empty, drop the submission silently — do not
   return an error, which just tells the bot to try again.
2. **Timing.** `started_at` is set when the form renders. If
   `now - started_at < 3000` ms, it was not typed by a person. The browser
   refuses and asks the visitor to send it again; your endpoint should drop it.

Most providers have a rules or filter feature that can do both. On Web3Forms,
the built-in `botcheck` field does the honeypot job and can be used instead.

## 4. The autoresponder

Send one, and **send it in the language in the `locale` field.** A visitor who
wrote in Russian and gets an English acknowledgement has learned something
about how the reply will go.

It should say:

- what they sent, quoted back — the tour, the dates, the number of travellers;
- who will answer, by name;
- within how many hours, matching `responseHours` in the company record;
- that a proposal is free and carries no obligation;
- what to do if nothing arrives.

The thank-you page says all of this too. They should agree — if you change the
response-time promise, change it in `src/content/company/ala-too-guides.md`,
which is where the page and this document both read it from.

## 5. Where enquiries go

Set the endpoint to deliver to a mailbox the office actually reads, not to a
dashboard somebody has to remember to open. If the provider supports it, put
`tour` and `locale` in the subject line so the inbox sorts itself.

## 6. Conversion tracking

The form fires two provider-agnostic signals, so any analytics tool works and
none is assumed:

| When                              | DOM event           | `dataLayer` event     |
| --------------------------------- | ------------------- | --------------------- |
| Submit passes validation          | `enquiry:submitted` | `enquiry_submitted`   |
| Thank-you page loads              | `enquiry:completed` | `enquiry_completed`   |
| WhatsApp or Telegram link clicked | `enquiry:chat`      | `enquiry_chat_opened` |

**Count `enquiry_completed`, not `enquiry_submitted`.** A native form post
navigates away, and an on-submit handler cannot be relied on to have reported
anything before the page unloads. The submit event is there for funnel analysis;
the thank-you page is the one that means it arrived.

`enquiry_chat_opened` matters as much as either. In this market a messaging
thread converts better than a form, and an operator who only counts form
submissions will conclude their contact page is failing when it is working.

## 7. Testing it

1. Set `PUBLIC_ENQUIRY_ENDPOINT`, rebuild, and submit the form — **with
   JavaScript disabled first.** It must post and land on the thank-you page.
   That is the path that has to work; the script is only an enhancement.
2. Submit again with JavaScript on. Check the validation messages appear in the
   page language and that focus moves to the first bad field.
3. Fill the honeypot using dev tools and submit. It should be dropped.
4. Submit within three seconds. It should be refused.
5. Check the autoresponder arrives, in the right language.
6. Check the enquiry reaches the office mailbox.

# What to look at, and what to ignore

This is for whoever checks the numbers each week. It assumes no technical
knowledge. It is deliberately short, because most analytics dashboards show
forty numbers and about four of them can change a decision.

## What we collect, and what we do not

The site uses a cookieless analytics tool — Plausible or Umami, set in the
environment, see `.env.example`. Neither sets a cookie, neither follows anyone
between websites, and neither stores anything that identifies a person. That is
why the site has no cookie banner: a banner is a tax on every visitor, and the
only honest way to avoid one is to collect nothing that needs consent.

We cannot tell you who visited. We can tell you how many, from where, which
pages, and which of six actions they took. That is enough to run the business.

**If anyone proposes adding a tool that needs a consent banner, the banner comes
with it.** No exceptions, and it should be a deliberate decision with a reason,
not something a plugin turns on.

## The one number that matters

**Enquiries per week.** Everything else on this page exists to explain a change
in that number.

Form events describe browser actions, not delivery:

| Event                         | Meaning                                     |
| ----------------------------- | ------------------------------------------- |
| `enquiry_submitted`           | A valid native POST attempt started         |
| `enquiry_confirmation_viewed` | The static page after submission was opened |

The confirmation page can also be opened directly. Neither event proves handler
acceptance, mailbox delivery or a company reply. The former `enquiry_completed`
page-load event was renamed to avoid treating it as a confirmed conversion.
Use handler-side acceptance/delivery evidence when a compatible handler is
configured and verified. See [enquiry-setup.md](enquiry-setup.md).

## The second number, which is easy to miss

**`enquiry_chat_opened`** — somebody opened WhatsApp or Telegram from the site.

In this market a messaging thread converts better than a form, and these people
never touch the form at all. An operator watching only form submissions will
conclude the contact page is failing while it is quietly working.

Add the two together when you ask "did enquiries go up".

The event records which channel. If Telegram is consistently ahead of WhatsApp
or the reverse, put the busier one first on the contact page.

## The rest, and what each one is actually for

**`phone_clicked`** — somebody tapped the phone number. Almost entirely mobile,
almost entirely people who want an answer now. If this is high in a week when
enquiries are low, people are trying to reach you faster than the form allows.

**`tour_viewed`** — a tour page was read. It carries three properties:

- `category` — trekking, ski touring, horse riding and so on
- `price_band` — see below
- `duration_days`

This is the demand signal. The categories people _read_ and the categories
people _enquire about_ are usually not the same list, and the gap between them
is the most useful thing in the whole dashboard. A category with many views and
no enquiries has a problem on the page, not in the market.

**`price_band` currently reads `unpriced` on every tour**, because no tour on the
site has a published price. That is correct and it will stay that way until real
prices are set. It is not a broken event.

**`filter_used`** — somebody narrowed the catalogue. Which axis they reach for
(category, destination, month, duration, difficulty) tells you how people
actually think about choosing a trip, which is worth knowing before rewriting
any page. Low usage is not a failure: most people browse the category grid.

**`language_switched`** — somebody changed language, recorded as from → to.

Watch **to → English**: it means a visitor arrived in German or French, found
the page thin, and switched to read the real thing. That is a translation gap
showing up as behaviour, and right now we know we have several — the tour
catalogue exists only in English and Russian. When German and French tours land,
this number should fall.

## What to ignore

**Bounce rate.** Somebody who reads one long destination page, learns what they
came for and leaves is a success. The metric cannot tell that apart from a
failure, so it tells you nothing.

**Time on page** for short pages. It is measured badly everywhere.

**Day-to-day changes in anything.** Traffic to a seasonal mountain business
moves in months, not days. Compare a week to the same week last year, or a month
to the month before. A bad Tuesday is a Tuesday.

**Total pageviews as a goal.** More readers of the wrong pages is not progress.
Enquiries per hundred tour-page views is a better number, and it is one you can
work out in your head.

## Search Console

Set `PUBLIC_GSC_VERIFICATION` to the token from Google's "HTML tag" verification
method — the content value only, not the whole tag. One token verifies the
entire domain, which covers all four languages, because they all live on the
same site under `/`, `/ru/`, `/de/` and `/fr/`.

After the domain is verified, **add four separate URL-prefix properties inside
it**, one per language:

```
https://<domain>/          (English)
https://<domain>/ru/
https://<domain>/de/
https://<domain>/fr/
```

They inherit the verification, so there is nothing more to install. The reason to
bother is that a single property averages all four languages together, and the
languages behave completely differently: English and Russian have the full
catalogue, German and French currently do not. Averaged, a real problem in one
language is invisible.

In Search Console, the two reports worth a weekly look:

1. **Performance → Queries.** What people typed to reach us. The phrases that
   bring people in are rarely the ones we expected, and they are free
   instructions about what to write next.
2. **Indexing → Pages.** If a page you expect to be found says "Excluded by
   'noindex'", check whether that is deliberate. Several pages are noindex on
   purpose right now — the blog, the reviews page, the German and French
   catalogues — and every one of them is listed with its reason in
   `docs/content-todo.md`.

## A weekly five minutes

1. Enquiries completed, plus chats opened. Up or down on the same week last year?
2. If down: did tour views fall too, or are people reading and not asking? Those
   are different problems.
3. Any category with plenty of views and no enquiries.
4. Search Console queries: anything new we could answer better.

Anything else can wait for the month.

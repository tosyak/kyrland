/**
 * Lighthouse CI, against the budgets in docs/performance.md.
 *
 * One URL per template rather than all 269 pages: 269 runs would take hours and
 * tell us nothing 22 do not. Locale coverage lives in scripts/check-a11y.mjs,
 * which is cheap enough to run everywhere.
 *
 * The thresholds are deliberately *not* set to the measured numbers. Measured
 * is performance 98–100 and CLS 0; the gates below are where a regression
 * becomes a problem worth blocking a merge for. A gate set at the current best
 * fails on noise and gets ignored, which is worse than no gate.
 *
 * LCP is gated at 2.5 s, not the 2.0 s budget, because Lighthouse *models* a
 * slow connection rather than applying one and reads about a second higher than
 * the applied-throttling harness. 2.0 s is the target; 2.5 s here is the same
 * target in this tool's units. See docs/performance.md for the two columns.
 */
const templates = [
  '/',
  '/tours/',
  '/tours/trekking/',
  '/tours/trekking/aksuu-traverse/',
  '/destinations/',
  '/destinations/kel-suu/',
  '/practical/',
  '/practical/altitude-and-acclimatisation/',
  '/faq/',
  '/compare/',
  '/compare/song-kul-or-kel-suu/',
  '/glossary/',
  '/about/',
  '/guides/',
  '/guides/mikhail/',
  '/guesthouse/',
  '/heritage/',
  '/heritage/ala-kul-1998/',
  '/contact/',
  '/blog/',
  '/reviews/',
  '/404.html',
  /* One page per other locale, to catch anything locale-shaped. */
  '/ru/',
  '/de/',
  '/fr/',
  '/ru/tours/',
];

const BASE = process.env.LHCI_BASE_URL || 'http://127.0.0.1:4321';

module.exports = {
  ci: {
    collect: {
      url: templates.map((p) => BASE + p),
      numberOfRuns: 1,
      settings: {
        preset: 'desktop',
        formFactor: 'mobile',
        screenEmulation: {
          mobile: true,
          width: 412,
          height: 823,
          deviceScaleFactor: 1.75,
          disabled: false,
        },
        throttling: {
          rttMs: 150,
          throughputKbps: 1638.4,
          cpuSlowdownMultiplier: 4,
          requestLatencyMs: 562.5,
          downloadThroughputKbps: 1638.4,
          uploadThroughputKbps: 675,
        },
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        skipAudits: [
          /* CI serves plain HTTP from localhost. Both of these pass on the real
             deploy and neither can pass here, so gating on them would train
             everybody to ignore a red build. HSTS and HTTPS are asserted
             against the live origin instead — see docs/launch.md. */
          'is-on-https',
          'redirects-http',
        ],
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        /* SEO is warn, not error: the deliberately noindex pages — the demo
           blog, the empty reviews page — score in the sixties on is-crawlable
           by design. Every reason is recorded in docs/content-todo.md. */
        'categories:seo': ['warn', { minScore: 0.9 }],

        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.05 }],
        'total-blocking-time': ['error', { maxNumericValue: 300 }],
        'total-byte-weight': ['error', { maxNumericValue: 1572864 }],

        'unused-javascript': 'off',
        'uses-long-cache-ttl': 'off',
      },
    },
    upload: { target: 'filesystem', outputDir: './.lighthouseci' },
  },
};

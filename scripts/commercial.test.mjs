import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commercial, comparePrices, parsePrice } from '../src/lib/commercial.mjs';
import { approvedFounders, organisationId } from '../src/lib/company-identity.mjs';

const now = new Date('2026-09-22T23:59:59Z');
const departure = (day, priceFrom = 450) => ({
  startDate: new Date(`${day}T00:00:00Z`),
  endDate: new Date(`${day}T23:59:59Z`),
  priceFrom,
  status: 'open',
});
const data = {
  priceFrom: 450,
  priceTiers: [{ minPeople: 2, maxPeople: 2, pricePerPerson: 450 }],
  departures: [departure('2026-09-23'), departure('2026-09-21'), departure('2026-09-22')],
};

test('unverified or absent approval hides all monetary data without mutating source', () => {
  for (const priceProvisional of [true, undefined]) {
    const source = { ...data, priceProvisional, departuresVerified: true };
    const copy = structuredClone(source);
    const result = commercial(source, now);
    assert.equal(result.price, undefined);
    assert.deepEqual(result.tiers, []);
    assert.ok(result.departures.every((d) => d.priceFrom === undefined));
    assert.deepEqual(source, copy);
  }
});

test('explicitly verified prices and tiers display independently of draft state', () => {
  for (const draft of [true, false]) {
    const result = commercial({ ...data, draft, priceProvisional: false }, now);
    assert.equal(result.price, 450);
    assert.deepEqual(result.tiers, data.priceTiers);
    assert.deepEqual(result.departures, []);
  }
});

test('public prices include exact standard group sizes and leave other source tiers intact', () => {
  const source = {
    priceFrom: 980,
    priceProvisional: false,
    priceTiers: [
      { minPeople: 1, maxPeople: 1, pricePerPerson: 1760 },
      { minPeople: 4, maxPeople: 5, pricePerPerson: 1300 },
      { minPeople: 6, maxPeople: 6, pricePerPerson: 1080 },
      { minPeople: 12, maxPeople: 12, pricePerPerson: 980 },
      { minPeople: 20, maxPeople: 20, pricePerPerson: 900 },
    ],
  };
  const copy = structuredClone(source);
  const result = commercial(source, now);
  assert.equal(result.price, 980);
  assert.deepEqual(result.tiers, [
    source.priceTiers[0],
    source.priceTiers[2],
    source.priceTiers[3],
  ]);
  assert.deepEqual(source, copy);
});

test('missing and invalid prices stay unknown; an explicitly verified zero remains zero', () => {
  for (const priceFrom of [undefined, NaN, Infinity, -1]) {
    const result = commercial({ ...data, priceFrom, priceProvisional: false }, now);
    assert.equal(result.price, undefined);
    assert.deepEqual(result.tiers, []);
  }
  assert.equal(commercial({ priceFrom: 0, priceProvisional: false }, now).price, 0);
});

test('departures require their own approval regardless of price approval', () => {
  for (const departuresVerified of [false, undefined]) {
    assert.deepEqual(
      commercial({ ...data, priceProvisional: false, departuresVerified }, now).departures,
      [],
    );
  }
});

test('UTC calendar cutoff includes today, excludes yesterday, sorts upcoming dates', () => {
  const result = commercial(
    { ...data, priceProvisional: false, departuresVerified: true },
    now,
  );
  assert.deepEqual(
    result.departures.map((d) => d.startDate.toISOString().slice(0, 10)),
    ['2026-09-22', '2026-09-23'],
  );
  assert.equal(result.departures[0].priceFrom, 450);
  const midnight = commercial(
    { ...data, departuresVerified: true },
    new Date('2026-09-23T00:00:00Z'),
  );
  assert.equal(midnight.departures.length, 1);
  assert.equal(
    commercial({ ...data, departuresVerified: true }, new Date('2026-09-24')).departures.length,
    0,
  );
});

test('unknown HTML attributes parse as unknown and sort last in both directions', () => {
  for (const raw of [undefined, '', ' ', 'NaN', 'Infinity', '-1'])
    assert.equal(parsePrice(raw), undefined);
  assert.equal(parsePrice('0'), 0);
  assert.equal(parsePrice('450'), 450);
  const rows = [
    { id: 'unknown', price: undefined },
    { id: 'high', price: 900 },
    { id: 'zero', price: 0 },
    { id: 'low', price: 450 },
    { id: 'unknown2', price: undefined },
  ];
  assert.deepEqual(
    [...rows].sort((a, b) => comparePrices(a.price, b.price)).map((r) => r.id),
    ['zero', 'low', 'high', 'unknown', 'unknown2'],
  );
  assert.deepEqual(
    [...rows].sort((a, b) => comparePrices(a.price, b.price, true)).map((r) => r.id),
    ['high', 'low', 'zero', 'unknown', 'unknown2'],
  );
});

test('founders depend only on explicit company relationships, never participation year', () => {
  const early = { data: { slug: 'early', yearsActive: { from: 1997 } } };
  const later = { data: { slug: 'later', yearsActive: { from: 2020 } } };
  assert.deepEqual(approvedFounders([], [early, later]), []);
  assert.deepEqual(approvedFounders(['later'], [early, later]), [later]);
  assert.deepEqual(approvedFounders(['early'], [early, later]), [early]);
  assert.deepEqual(approvedFounders(['unknown'], [early, later]), []);
});

test('all company references use the configured root identity', () => {
  assert.equal(
    organisationId('https://configured.invalid/ru/about/'),
    'https://configured.invalid/#organisation',
  );
});

// Exercise the actual JSON-LD builders, not just the eligibility helper.
const { touristTrip, travelAgency } = await import('../src/lib/schema-org.ts');
const tripOptions = {
  site: 'https://configured.invalid',
  url: '/tours/test/',
  places: [],
  category: undefined,
  guides: [],
};
const tripData = {
  ...data,
  title: 'Fixture',
  summary: 'Fixture only',
  currency: 'USD',
  itinerary: [],
  activities: [],
};
test('Offers require publication and verified prices; empty schedules invent no availability', () => {
  for (const draft of [true, false]) {
    assert.equal(
      touristTrip({ data: { ...tripData, draft, priceProvisional: true } }, tripOptions).offers,
      undefined,
    );
  }
  assert.equal(
    touristTrip({ data: { ...tripData, draft: true, priceProvisional: false } }, tripOptions)
      .offers,
    undefined,
  );
  const offer = touristTrip(
    { data: { ...tripData, draft: false, priceProvisional: false } },
    tripOptions,
  ).offers;
  assert.equal(offer.price, 450);
  assert.equal(offer.availability, undefined);
  assert.equal(offer.validThrough, undefined);
  assert.equal(
    touristTrip(
      { data: { ...tripData, draft: false, priceProvisional: false, priceIndicative: true } },
      tripOptions,
    ).offers,
    undefined,
  );
  const future = { ...departure('2100-01-01'), status: 'limited' };
  const available = touristTrip(
    {
      data: {
        ...tripData,
        draft: false,
        priceProvisional: false,
        departuresVerified: true,
        departures: [future],
      },
    },
    tripOptions,
  ).offers;
  assert.equal(available.availability, 'https://schema.org/InStock');
});

test('TravelAgency omits unapproved founders and resolves approved Person IDs', () => {
  const guide = { data: { slug: 'late', name: 'Fixture Person', yearsActive: { from: 2020 } } };
  const company = {
    tradingName: 'Fixture brand',
    founders: [],
    sameAs: [],
    address: [],
    additionalPhones: [],
    openingHours: [],
    replyLanguages: [],
  };
  const options = { site: 'https://configured.invalid', url: '/ru/about/', guides: [guide] };
  assert.equal(travelAgency({ data: company }, options).founder, undefined);
  const entity = travelAgency({ data: { ...company, founders: ['late'] } }, options);
  assert.equal(entity['@id'], 'https://configured.invalid/#organisation');
  assert.deepEqual(entity.founder, [
    {
      '@type': 'Person',
      '@id': 'https://configured.invalid/about/#late',
      name: 'Fixture Person',
    },
  ]);
});

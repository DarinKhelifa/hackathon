import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTestServer, postJson } from './testServer';

process.env.NODE_ENV = 'production';
process.env.GEMINI_API_KEY = '';

const tours = [
  { id: 'paris-culture', title: 'Paris Art Walk', city: 'Paris', category: 'Culture', price: 35, isFree: false, spotsLeft: 4 },
  { id: 'tokyo-food', title: 'Tokyo Food Crawl', city: 'Tokyo', category: 'Food', price: 50, isFree: false, spotsLeft: 5 },
  { id: 'paris-history', title: 'Paris History Walk', city: 'Paris', category: 'History', price: 25, isFree: false, spotsLeft: 3 },
  { id: 'full-tour', title: 'Sold Out Walk', city: 'Paris', category: 'Culture', price: 10, isFree: false, spotsLeft: 0 },
];

test('AI recommendations are constrained to available tours and prior bookings are excluded', async t => {
  let contextSnapshot: unknown;
  const server = await createTestServer({
    recommendationGenerator: async context => {
      contextSnapshot = context;
      return {
        recommendations: [
          { tourId: 'paris-culture', reason: 'Matches the interests you selected.' },
          { tourId: 'paris-history', reason: 'Already booked.' },
          { tourId: 'unknown-tour', reason: 'Not in the catalog.' },
          { tourId: 'paris-culture', reason: 'Duplicate.' },
        ],
      };
    },
  });
  t.after(server.close);

  const response = await postJson(`${server.baseUrl}/api/recommendations`, {
    preferences: { city: 'Paris', category: 'Culture', maxPrice: 40 },
    viewedTourIds: ['tokyo-food'],
    bookedTourIds: ['paris-history'],
    tours,
  });
  assert.equal(response.status, 200);
  const body = await response.json() as { source: string; recommendations: Array<{ tourId: string; reason: string }> };
  assert.equal(body.source, 'ai');
  assert.deepEqual(body.recommendations.map(recommendation => recommendation.tourId), ['paris-culture']);
  assert.equal(body.recommendations[0].reason, 'Matches the interests you selected.');
  assert.deepEqual((contextSnapshot as { viewedTours: Array<{ id: string }> }).viewedTours.map(tour => tour.id), ['tokyo-food']);
  assert.deepEqual((contextSnapshot as { bookedTours: Array<{ id: string }> }).bookedTours.map(tour => tour.id), ['paris-history']);
});

test('missing Gemini configuration returns explicit preference-based recommendations', async t => {
  const server = await createTestServer();
  t.after(server.close);

  const response = await postJson(`${server.baseUrl}/api/recommendations`, {
    preferences: { city: 'Paris', category: 'Culture', maxPrice: 40 },
    viewedTourIds: ['tokyo-food'],
    bookedTourIds: ['paris-history'],
    tours,
  });
  assert.equal(response.status, 200);
  const body = await response.json() as {
    source: string;
    message: string;
    recommendations: Array<{ tourId: string; reason: string }>;
  };
  assert.equal(body.source, 'fallback');
  assert.match(body.message, /AI recommendations are unavailable/);
  assert.deepEqual(body.recommendations.map(recommendation => recommendation.tourId), ['paris-culture']);
  assert.match(body.recommendations[0].reason, /Paris destination preference/);
});

test('recommendation endpoint rejects malformed tour catalogs', async t => {
  const server = await createTestServer();
  t.after(server.close);

  const response = await postJson(`${server.baseUrl}/api/recommendations`, { tours: [] });
  assert.equal(response.status, 400);
});

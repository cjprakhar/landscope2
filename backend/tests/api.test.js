/**
 * End-to-end API tests. They run against a throwaway in-memory MongoDB
 * (mongodb-memory-server, dev-only) so they never touch your Atlas data.
 * The application itself only connects to MONGODB_URI (Atlas).
 *   npm test
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test-secret-'.padEnd(64, 'x');
process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT = '1000';

const { connectDB } = require('../config/db');
const createApp = require('../app');
const User = require('../models/User');
const Locality = require('../models/Locality');
const Favorite = require('../models/Favorite');
const data = require('../scripts/localityData');
const scoring = require('../utils/localityScoring');

let mongod;
let server;
let base;
const tokens = {};

async function api(method, path, { body, token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri('landscope-test'));
  await Promise.all([User.syncIndexes(), Locality.syncIndexes(), Favorite.syncIndexes()]);
  for (const l of data) await Locality.create(l);
  await User.create({ name: 'Admin', email: 'admin@test.dev', password: 'AdminPass123', role: 'ADMIN' });
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongod?.stop();
});

test('scoring formula matches spec', () => {
  assert.equal(scoring.airScore(100), 80);
  assert.equal(scoring.airScore(900), 0);
  assert.equal(scoring.affordabilityScore(5, 5, 5), 50);
  assert.equal(scoring.affordabilityScore(5, 5, 15), 100);
  assert.equal(scoring.greenScore(10, 50), 0.6 * 50 + 0.4 * 50);
  assert.equal(scoring.aqiCategory(150), 'Moderate');
  const sum = Object.values(scoring.WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
});

test('health endpoint reports database status without secrets', async () => {
  const r = await api('GET', '/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.database, 'connected');
  assert.ok(!JSON.stringify(r.body).includes('mongodb://'));
});

test('registration validates input and never grants ADMIN', async () => {
  let r = await api('POST', '/api/auth/register', { body: { name: 'A', email: 'bad', password: '123' } });
  assert.equal(r.status, 400);
  r = await api('POST', '/api/auth/register', {
    body: { name: 'Riya', email: 'riya@test.dev', password: 'secret123', confirmPassword: 'nope1234' },
  });
  assert.equal(r.status, 400);
  r = await api('POST', '/api/auth/register', {
    body: { name: 'Riya', email: 'Riya@Test.dev', password: 'secret123', confirmPassword: 'secret123', role: 'ADMIN' },
  });
  assert.equal(r.status, 201);
  assert.equal(r.body.user.role, 'USER');
  assert.equal(r.body.user.email, 'riya@test.dev');
  assert.equal(r.body.user.password, undefined);
  r = await api('POST', '/api/auth/register', {
    body: { name: 'Riya', email: 'riya@test.dev', password: 'secret123', confirmPassword: 'secret123' },
  });
  assert.equal(r.status, 409);
});

test('login works, invalid login rejected, /me protected', async () => {
  let r = await api('POST', '/api/auth/login', { body: { email: 'riya@test.dev', password: 'wrongpass1' } });
  assert.equal(r.status, 401);
  r = await api('POST', '/api/auth/login', { body: { email: 'riya@test.dev', password: 'secret123' } });
  assert.equal(r.status, 200);
  tokens.user = r.body.token;
  r = await api('POST', '/api/auth/login', { body: { email: 'admin@test.dev', password: 'AdminPass123' } });
  tokens.admin = r.body.token;
  assert.equal(r.body.user.role, 'ADMIN');

  assert.equal((await api('GET', '/api/auth/me')).status, 401);
  assert.equal((await api('GET', '/api/auth/me', { token: 'garbage' })).status, 401);
  r = await api('GET', '/api/auth/me', { token: tokens.user });
  assert.equal(r.status, 200);
  assert.equal(r.body.user.name, 'Riya');
});

test('NoSQL operator injection in login is rejected', async () => {
  const r = await api('POST', '/api/auth/login', { body: { email: { $ne: null }, password: { $ne: null } } });
  assert.equal(r.status, 400);
});

test('localities list, sort, search, details by slug, compare', async () => {
  let r = await api('GET', '/api/localities');
  assert.equal(r.status, 200);
  assert.equal(r.body.count, 10);
  const overall = r.body.data.map((l) => l.scores.overall);
  assert.deepEqual(overall, [...overall].sort((a, b) => b - a));

  r = await api('GET', '/api/localities?sort=price');
  assert.equal(r.body.data[0].name, 'Electronic City');

  r = await api('GET', '/api/localities/search?q=white');
  assert.equal(r.body.count, 1);
  assert.equal(r.body.data[0].slug, 'whitefield');

  r = await api('GET', '/api/localities/search?q=.*');
  assert.equal(r.body.count, 0, 'regex characters are escaped');

  r = await api('GET', '/api/localities/whitefield');
  assert.equal(r.status, 200);
  assert.equal(r.body.data.airQuality.category, 'Moderate');
  assert.ok(r.body.data.scores.overall > 0);
  const listScore = (await api('GET', '/api/localities')).body.data.find((l) => l.slug === 'whitefield').scores;
  assert.deepEqual(r.body.data.scores, listScore, 'details and list scores are identical');

  assert.equal((await api('GET', '/api/localities/nowhere')).status, 404);

  r = await api('GET', '/api/localities/compare?first=whitefield&second=jayanagar');
  assert.equal(r.status, 200);
  assert.equal(r.body.data.winners.aqi, 'second');
  assert.equal(r.body.data.winners.pricePerSqFt, 'first');
  assert.equal((await api('GET', '/api/localities/compare?first=whitefield&second=whitefield')).status, 400);
});

test('normal users cannot access admin APIs', async () => {
  assert.equal((await api('GET', '/api/admin/stats', { token: tokens.user })).status, 403);
  assert.equal((await api('GET', '/api/admin/users', { token: tokens.user })).status, 403);
  assert.equal((await api('POST', '/api/localities', { token: tokens.user, body: {} })).status, 403);
  assert.equal((await api('GET', '/api/admin/stats')).status, 401);
});

test('favourites persist, are unique and private', async () => {
  const wf = (await api('GET', '/api/localities/whitefield')).body.data;
  let r = await api('POST', `/api/favorites/${wf._id}`, { token: tokens.user });
  assert.equal(r.status, 201);
  r = await api('POST', `/api/favorites/${wf._id}`, { token: tokens.user });
  assert.equal(r.status, 409, 'duplicate favourite prevented');
  r = await api('GET', `/api/favorites/check/${wf._id}`, { token: tokens.user });
  assert.equal(r.body.favorited, true);
  r = await api('GET', '/api/favorites', { token: tokens.user });
  assert.equal(r.body.count, 1);
  r = await api('GET', '/api/favorites', { token: tokens.admin });
  assert.equal(r.body.count, 0, 'other users do not see it');
  assert.equal(await Favorite.countDocuments(), 1);
  assert.equal((await api('POST', '/api/favorites/not-an-id', { token: tokens.user })).status, 400);
});

test('admin locality CRUD with validation and favourite cascade', async () => {
  const payload = {
    name: 'Malleshwaram', city: 'Bengaluru', state: 'Karnataka', latitude: 13.0035, longitude: 77.5647,
    airQuality: { aqi: 70 }, waterlogging: { risk: 'LOW', historicalReports: 3 }, safety: { score: 85 },
    property: { pricePerSqFt: 13000, averageMonthlyRent: 30000 },
    connectivity: { score: 80, metroAvailable: true, busAvailable: true, nearbyHospitals: 12, nearbySchools: 20 },
    greenSpaces: { nearbyParks: 15, greenCoverPercent: 35 },
  };
  let r = await api('POST', '/api/localities', { token: tokens.admin, body: { ...payload, safety: { score: 150 } } });
  assert.equal(r.status, 400);

  r = await api('POST', '/api/localities', { token: tokens.admin, body: payload });
  assert.equal(r.status, 201);
  const id = r.body.data._id;
  assert.equal(r.body.data.slug, 'malleshwaram');
  assert.equal(r.body.data.airQuality.category, 'Satisfactory');

  r = await api('POST', '/api/localities', { token: tokens.admin, body: payload });
  assert.equal(r.status, 409, 'duplicate slug in same city rejected');

  r = await api('PUT', `/api/localities/${id}`, { token: tokens.admin, body: { ...payload, airQuality: { aqi: 250 } } });
  assert.equal(r.status, 200);
  assert.equal(r.body.data.airQuality.category, 'Poor');

  r = await api('GET', '/api/admin/stats', { token: tokens.admin });
  assert.equal(r.body.data.localities, 11);
  assert.equal(r.body.data.users, 2);

  await api('POST', `/api/favorites/${id}`, { token: tokens.user });
  r = await api('DELETE', `/api/localities/${id}`, { token: tokens.admin });
  assert.equal(r.status, 200);
  assert.equal(r.body.removedFavorites, 1);
  assert.equal(await Favorite.countDocuments({ locality: id }), 0);
  assert.equal((await api('DELETE', `/api/localities/${id}`, { token: tokens.admin })).status, 404);

  r = await api('GET', '/api/admin/users', { token: tokens.admin });
  assert.equal(r.status, 200);
  assert.ok(r.body.data.every((u) => u.password === undefined));
});

test('remove favourite', async () => {
  const wf = (await api('GET', '/api/localities/whitefield')).body.data;
  assert.equal((await api('DELETE', `/api/favorites/${wf._id}`, { token: tokens.user })).status, 200);
  assert.equal((await api('DELETE', `/api/favorites/${wf._id}`, { token: tokens.user })).status, 404);
});

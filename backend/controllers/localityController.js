const mongoose = require('mongoose');
const Locality = require('../models/Locality');
const Favorite = require('../models/Favorite');
const HttpError = require('../utils/httpError');
const { withScores } = require('../utils/localityScoring');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Dataset-wide price range so affordability is always normalized against all localities. */
async function datasetPrices() {
  return Locality.find({}, { 'property.pricePerSqFt': 1 }).lean();
}

async function scored(localities) {
  return withScores(localities, await datasetPrices());
}

const SORTS = {
  overall: (a, b) => b.scores.overall - a.scores.overall,
  price: (a, b) => a.property.pricePerSqFt - b.property.pricePerSqFt,
  safety: (a, b) => b.safety.score - a.safety.score,
  aqi: (a, b) => a.airQuality.aqi - b.airQuality.aqi,
  name: (a, b) => a.name.localeCompare(b.name),
};

// GET /api/localities?q=&city=&sort=
async function listLocalities(req, res) {
  const filter = {};
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (typeof req.query.city === 'string' && req.query.city.trim()) {
    filter.city = { $regex: `^${escapeRegex(req.query.city.trim())}$`, $options: 'i' };
  }
  const docs = await Locality.find(filter).lean();
  const data = await scored(docs);
  const sortKey = typeof req.query.sort === 'string' && SORTS[req.query.sort] ? req.query.sort : 'overall';
  data.sort(SORTS[sortKey]);
  res.json({ success: true, count: data.length, data });
}

// GET /api/localities/search?q=
async function searchLocalities(req, res) {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
  if (!q) throw new HttpError(400, 'Query parameter "q" is required');
  const docs = await Locality.find({ name: { $regex: escapeRegex(q), $options: 'i' } }).limit(20).lean();
  const data = await scored(docs);
  res.json({ success: true, count: data.length, data });
}

async function findByIdOrSlug(idOrSlug) {
  if (typeof idOrSlug !== 'string' || !idOrSlug) return null;
  if (mongoose.isValidObjectId(idOrSlug)) {
    const byId = await Locality.findById(idOrSlug).lean();
    if (byId) return byId;
  }
  return Locality.findOne({ slug: idOrSlug.toLowerCase() }).lean();
}

// GET /api/localities/:idOrSlug
async function getLocality(req, res) {
  const doc = await findByIdOrSlug(req.params.idOrSlug);
  if (!doc) throw new HttpError(404, 'Locality not found');
  const [data] = await scored([doc]);
  res.json({ success: true, data });
}

// Metric definitions used to decide which locality performs better.
const METRICS = [
  ['aqi', (l) => l.airQuality.aqi, 'lower'],
  ['waterlogging', (l) => ({ LOW: 1, MODERATE: 2, HIGH: 3 })[l.waterlogging.risk], 'lower'],
  ['safety', (l) => l.safety.score, 'higher'],
  ['pricePerSqFt', (l) => l.property.pricePerSqFt, 'lower'],
  ['averageMonthlyRent', (l) => l.property.averageMonthlyRent, 'lower'],
  ['connectivity', (l) => l.connectivity.score, 'higher'],
  ['nearbyHospitals', (l) => l.connectivity.nearbyHospitals, 'higher'],
  ['nearbySchools', (l) => l.connectivity.nearbySchools, 'higher'],
  ['nearbyParks', (l) => l.greenSpaces.nearbyParks, 'higher'],
  ['greenCoverPercent', (l) => l.greenSpaces.greenCoverPercent, 'higher'],
  ['overall', (l) => l.scores.overall, 'higher'],
];

// GET /api/localities/compare?first=&second=
async function compareLocalities(req, res) {
  const { first, second } = req.query;
  if (typeof first !== 'string' || typeof second !== 'string' || !first || !second) {
    throw new HttpError(400, 'Query parameters "first" and "second" are required');
  }
  if (first === second) throw new HttpError(400, 'Choose two different localities to compare');

  const [a, b] = await Promise.all([findByIdOrSlug(first), findByIdOrSlug(second)]);
  if (!a || !b) throw new HttpError(404, 'One or both localities were not found');
  if (String(a._id) === String(b._id)) throw new HttpError(400, 'Choose two different localities to compare');

  const [sa, sb] = await scored([a, b]);
  const winners = {};
  for (const [key, get, better] of METRICS) {
    const va = get(sa);
    const vb = get(sb);
    winners[key] = va === vb ? 'tie' : (better === 'lower' ? va < vb : va > vb) ? 'first' : 'second';
  }
  res.json({ success: true, data: { first: sa, second: sb, winners } });
}

/* ---------- Admin CRUD ---------- */

const toNum = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));
const toBool = (v) => v === true || v === 'true';
const toStr = (v) => (typeof v === 'string' ? v.trim() : undefined);

/** Whitelist and coerce the incoming body — never pass req.body straight to Mongoose. */
function pickLocality(body = {}) {
  const b = body || {};
  return {
    name: toStr(b.name),
    city: toStr(b.city),
    state: toStr(b.state),
    latitude: toNum(b.latitude),
    longitude: toNum(b.longitude),
    airQuality: { aqi: toNum(b.airQuality?.aqi) },
    waterlogging: {
      risk: toStr(b.waterlogging?.risk)?.toUpperCase(),
      historicalReports: toNum(b.waterlogging?.historicalReports),
    },
    safety: { score: toNum(b.safety?.score) },
    property: {
      pricePerSqFt: toNum(b.property?.pricePerSqFt),
      averageMonthlyRent: toNum(b.property?.averageMonthlyRent),
    },
    connectivity: {
      score: toNum(b.connectivity?.score),
      metroAvailable: toBool(b.connectivity?.metroAvailable),
      busAvailable: toBool(b.connectivity?.busAvailable),
      nearbyHospitals: toNum(b.connectivity?.nearbyHospitals),
      nearbySchools: toNum(b.connectivity?.nearbySchools),
    },
    greenSpaces: {
      nearbyParks: toNum(b.greenSpaces?.nearbyParks),
      greenCoverPercent: toNum(b.greenSpaces?.greenCoverPercent),
    },
  };
}

function assertNumbers(obj, path = '') {
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'number' && !Number.isFinite(v)) throw new HttpError(400, `${path}${k} must be a number`);
    if (v && typeof v === 'object') assertNumbers(v, `${path}${k}.`);
  }
}

// POST /api/localities
async function createLocality(req, res) {
  const data = pickLocality(req.body);
  assertNumbers(data);
  const doc = await Locality.create(data);
  const [scoredDoc] = await scored([doc.toObject()]);
  res.status(201).json({ success: true, data: scoredDoc });
}

// PUT /api/localities/:id
async function updateLocality(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid locality id');
  const doc = await Locality.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Locality not found');
  const data = pickLocality(req.body);
  assertNumbers(data);
  doc.set(data);
  await doc.save();
  const [scoredDoc] = await scored([doc.toObject()]);
  res.json({ success: true, data: scoredDoc });
}

// DELETE /api/localities/:id — cascades favourites referencing the locality.
async function deleteLocality(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid locality id');
  const doc = await Locality.findByIdAndDelete(req.params.id);
  if (!doc) throw new HttpError(404, 'Locality not found');
  const { deletedCount } = await Favorite.deleteMany({ locality: doc._id });
  res.json({ success: true, message: `Deleted ${doc.name}`, removedFavorites: deletedCount });
}

module.exports = {
  listLocalities,
  searchLocalities,
  getLocality,
  compareLocalities,
  createLocality,
  updateLocality,
  deleteLocality,
  scored,
};

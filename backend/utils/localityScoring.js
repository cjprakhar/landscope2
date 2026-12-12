/**
 * LandScope scoring — the single source of truth for every score shown in the app.
 * The API attaches these scores to every locality it returns, so the dashboard,
 * details page and comparison page always show the same numbers.
 *
 * Scores are comparative demo indicators based on the available dataset.
 * They are not official safety, environmental or property valuations.
 */

const WEIGHTS = Object.freeze({
  air: 0.2,
  waterlogging: 0.15,
  safety: 0.2,
  affordability: 0.15,
  connectivity: 0.15,
  green: 0.15,
});

const WATERLOGGING_SCORES = Object.freeze({ LOW: 90, MODERATE: 60, HIGH: 30 });

function aqiCategory(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe';
}

const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));

function airScore(aqi) {
  return Math.max(0, 100 - Math.min(aqi, 500) / 5);
}

function waterloggingScore(risk) {
  return WATERLOGGING_SCORES[risk] ?? 0;
}

function affordabilityScore(price, minPrice, maxPrice) {
  if (maxPrice === minPrice) return 50;
  return clamp(((maxPrice - price) / (maxPrice - minPrice)) * 100);
}

function greenScore(parks, greenCoverPercent) {
  const parksComponent = Math.min(100, parks * 5);
  return 0.6 * parksComponent + 0.4 * clamp(greenCoverPercent);
}

/**
 * @param {object} locality  plain locality object
 * @param {{min:number,max:number}} priceRange  min/max pricePerSqFt across the dataset
 */
function scoreLocality(locality, priceRange) {
  const parts = {
    air: airScore(locality.airQuality.aqi),
    waterlogging: waterloggingScore(locality.waterlogging.risk),
    safety: clamp(locality.safety.score),
    affordability: affordabilityScore(locality.property.pricePerSqFt, priceRange.min, priceRange.max),
    connectivity: clamp(locality.connectivity.score),
    green: greenScore(locality.greenSpaces.nearbyParks, locality.greenSpaces.greenCoverPercent),
  };
  const overall = Object.keys(WEIGHTS).reduce((sum, k) => sum + parts[k] * WEIGHTS[k], 0);
  const rounded = {};
  for (const k of Object.keys(parts)) rounded[k] = Math.round(parts[k]);
  return { ...rounded, overall: Math.round(overall) };
}

function priceRangeOf(localities) {
  const prices = localities.map((l) => l.property.pricePerSqFt);
  if (!prices.length) return { min: 0, max: 0 };
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** Attach `scores` to each locality, using the given dataset for affordability normalization. */
function withScores(localities, dataset = localities) {
  const range = priceRangeOf(dataset);
  return localities.map((l) => ({ ...l, scores: scoreLocality(l, range) }));
}

module.exports = {
  WEIGHTS,
  WATERLOGGING_SCORES,
  aqiCategory,
  airScore,
  waterloggingScore,
  affordabilityScore,
  greenScore,
  scoreLocality,
  priceRangeOf,
  withScores,
};

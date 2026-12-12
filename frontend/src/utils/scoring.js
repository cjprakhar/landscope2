/**
 * Display helpers for LandScope scores.
 *
 * The numeric scores themselves are calculated ONCE, on the backend
 * (backend/utils/localityScoring.js), and returned with every locality as `locality.scores`.
 * The UI never recalculates them, so the dashboard, details and comparison pages always agree.
 * The constants below mirror the backend formula so it can be explained to users.
 */

export const SCORE_DISCLAIMER =
  'LandScope scores are comparative demo indicators based on the available dataset. They are not official safety, environmental or property valuations.';

export const SAMPLE_DATA_NOTE = 'Illustrative sample data – not live or official measurements.';

export const SCORE_PARTS = [
  { key: 'air', label: 'Air quality', weight: 20, formula: '100 − min(AQI, 500) ÷ 5' },
  { key: 'waterlogging', label: 'Waterlogging', weight: 15, formula: 'LOW 90 · MODERATE 60 · HIGH 30' },
  { key: 'safety', label: 'Safety', weight: 20, formula: 'Safety indicator (0–100)' },
  { key: 'affordability', label: 'Affordability', weight: 15, formula: 'Min–max of ₹/sq. ft. across dataset (cheaper = higher)' },
  { key: 'connectivity', label: 'Connectivity', weight: 15, formula: 'Connectivity indicator (0–100)' },
  { key: 'green', label: 'Green spaces', weight: 15, formula: '60% × min(100, parks × 5) + 40% × green cover %' },
];

export function aqiCategory(aqi) {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe';
}

const AQI_TONES = {
  Good: 'emerald',
  Satisfactory: 'lime',
  Moderate: 'amber',
  Poor: 'orange',
  'Very Poor': 'red',
  Severe: 'rose',
};
export const aqiTone = (aqi) => AQI_TONES[aqiCategory(aqi)];

export const RISK_TONES = { LOW: 'emerald', MODERATE: 'amber', HIGH: 'red' };

export function scoreTone(score) {
  if (score >= 75) return 'emerald';
  if (score >= 60) return 'teal';
  if (score >= 45) return 'amber';
  return 'red';
}

export function scoreLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 70) return 'Very good';
  if (score >= 60) return 'Good';
  if (score >= 45) return 'Fair';
  return 'Needs attention';
}

export function safetyCategory(score) {
  if (score >= 80) return 'High';
  if (score >= 65) return 'Moderate-High';
  if (score >= 50) return 'Moderate';
  return 'Low';
}

export function greenCategory(score) {
  if (score >= 70) return 'Very green';
  if (score >= 50) return 'Green';
  if (score >= 30) return 'Some greenery';
  return 'Limited greenery';
}

/** Tailwind classes per tone (spelled out so Tailwind keeps them in the build). */
export const TONE = {
  emerald: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', bar: 'bg-emerald-500', text: 'text-emerald-600', hex: '#10b981' },
  teal: { badge: 'bg-teal-50 text-teal-700 ring-teal-600/20', bar: 'bg-teal-500', text: 'text-teal-600', hex: '#14b8a6' },
  lime: { badge: 'bg-lime-50 text-lime-700 ring-lime-600/20', bar: 'bg-lime-500', text: 'text-lime-600', hex: '#84cc16' },
  amber: { badge: 'bg-amber-50 text-amber-700 ring-amber-600/20', bar: 'bg-amber-500', text: 'text-amber-600', hex: '#f59e0b' },
  orange: { badge: 'bg-orange-50 text-orange-700 ring-orange-600/20', bar: 'bg-orange-500', text: 'text-orange-600', hex: '#f97316' },
  red: { badge: 'bg-red-50 text-red-700 ring-red-600/20', bar: 'bg-red-500', text: 'text-red-600', hex: '#ef4444' },
  rose: { badge: 'bg-rose-50 text-rose-800 ring-rose-700/20', bar: 'bg-rose-700', text: 'text-rose-700', hex: '#be123c' },
  slate: { badge: 'bg-slate-100 text-slate-700 ring-slate-500/20', bar: 'bg-slate-400', text: 'text-slate-600', hex: '#94a3b8' },
};

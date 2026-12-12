/**
 * Display helpers for LandScope scores.
 *
 * The numeric scores are calculated ONCE, on the backend (backend/utils/localityScoring.js),
 * and returned with every locality as `locality.scores`. The UI never recalculates them,
 * so every page shows identical numbers. The constants below only describe the formula.
 */

export const SCORE_DISCLAIMER =
  'LandScope scores are comparative demo indicators based on the available dataset. They are not official safety, environmental or property valuations.';

export const SAMPLE_DATA_NOTE = 'Illustrative sample data — not live or official measurements.';

export const SCORE_PARTS = [
  { key: 'air', label: 'Air quality', weight: 20, formula: '100 − min(AQI, 500) ÷ 5' },
  { key: 'waterlogging', label: 'Waterlogging', weight: 15, formula: 'LOW 90 · MODERATE 60 · HIGH 30' },
  { key: 'safety', label: 'Safety', weight: 20, formula: 'Safety indicator (0–100)' },
  { key: 'affordability', label: 'Affordability', weight: 15, formula: 'Min–max of ₹/sq. ft. across the dataset (cheaper = higher)' },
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

const AQI_TONES = { Good: 'good', Satisfactory: 'ok', Moderate: 'fair', Poor: 'poor', 'Very Poor': 'bad', Severe: 'severe' };
export const aqiTone = (aqi) => AQI_TONES[aqiCategory(aqi)];

export const RISK_TONES = { LOW: 'good', MODERATE: 'fair', HIGH: 'bad' };
export const RISK_LABEL = { LOW: 'Low', MODERATE: 'Moderate', HIGH: 'High' };

export function scoreTone(score) {
  if (score >= 75) return 'good';
  if (score >= 60) return 'brand';
  if (score >= 45) return 'fair';
  return 'bad';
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
  if (score >= 65) return 'Moderately high';
  if (score >= 50) return 'Moderate';
  return 'Low';
}

export function greenCategory(score) {
  if (score >= 70) return 'Very green';
  if (score >= 50) return 'Green';
  if (score >= 30) return 'Some greenery';
  return 'Limited greenery';
}

/** Tailwind classes per semantic tone (spelled out so Tailwind keeps them). */
export const TONE = {
  good: { badge: 'bg-success-bg text-success', bar: 'bg-success', text: 'text-success', hex: '#27835B' },
  ok: { badge: 'bg-[#EEF4E6] text-[#4F7A2E]', bar: 'bg-[#6E9A4A]', text: 'text-[#4F7A2E]', hex: '#6E9A4A' },
  brand: { badge: 'bg-forest-50 text-forest', bar: 'bg-forest', text: 'text-forest', hex: '#174C3C' },
  fair: { badge: 'bg-warning-bg text-warning-ink', bar: 'bg-warning', text: 'text-warning-ink', hex: '#D89A36' },
  poor: { badge: 'bg-[#FBEDE3] text-[#9A5420]', bar: 'bg-[#C9773A]', text: 'text-[#9A5420]', hex: '#C9773A' },
  bad: { badge: 'bg-danger-bg text-danger-ink', bar: 'bg-danger', text: 'text-danger-ink', hex: '#CE5757' },
  severe: { badge: 'bg-[#F5E1E1] text-[#7E2A2A]', bar: 'bg-[#9E3535]', text: 'text-[#7E2A2A]', hex: '#9E3535' },
  neutral: { badge: 'bg-canvas text-muted ring-1 ring-inset ring-line', bar: 'bg-sage', text: 'text-muted', hex: '#A9BDAE' },
};

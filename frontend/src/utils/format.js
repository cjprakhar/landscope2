const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const num = new Intl.NumberFormat('en-IN');

export const formatINR = (v) => (Number.isFinite(Number(v)) ? inr.format(Number(v)) : '—');
export const formatNumber = (v) => (Number.isFinite(Number(v)) ? num.format(Number(v)) : '—');
export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

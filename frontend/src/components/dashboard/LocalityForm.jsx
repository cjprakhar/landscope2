import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Building2, Droplets, IndianRupee, MapPin, Save, ShieldCheck, TrainFront, Trees, Wind, X } from 'lucide-react';
import { Badge, Spinner } from '../common/ui';
import { aqiCategory, aqiTone } from '../../utils/scoring';

const EMPTY = {
  name: '', city: 'Bengaluru', state: 'Karnataka', latitude: '', longitude: '',
  aqi: '', risk: 'LOW', historicalReports: '', safety: '',
  pricePerSqFt: '', averageMonthlyRent: '',
  connectivity: '', metroAvailable: false, busAvailable: true, nearbyHospitals: '', nearbySchools: '',
  nearbyParks: '', greenCoverPercent: '',
};

const fromLocality = (l) => ({
  name: l.name, city: l.city, state: l.state, latitude: l.latitude, longitude: l.longitude,
  aqi: l.airQuality.aqi, risk: l.waterlogging.risk, historicalReports: l.waterlogging.historicalReports,
  safety: l.safety.score, pricePerSqFt: l.property.pricePerSqFt, averageMonthlyRent: l.property.averageMonthlyRent,
  connectivity: l.connectivity.score, metroAvailable: l.connectivity.metroAvailable, busAvailable: l.connectivity.busAvailable,
  nearbyHospitals: l.connectivity.nearbyHospitals, nearbySchools: l.connectivity.nearbySchools,
  nearbyParks: l.greenSpaces.nearbyParks, greenCoverPercent: l.greenSpaces.greenCoverPercent,
});

const toPayload = (f) => ({
  name: f.name.trim(), city: f.city.trim(), state: f.state.trim(),
  latitude: Number(f.latitude), longitude: Number(f.longitude),
  airQuality: { aqi: Number(f.aqi) },
  waterlogging: { risk: f.risk, historicalReports: Number(f.historicalReports) },
  safety: { score: Number(f.safety) },
  property: { pricePerSqFt: Number(f.pricePerSqFt), averageMonthlyRent: Number(f.averageMonthlyRent) },
  connectivity: {
    score: Number(f.connectivity), metroAvailable: f.metroAvailable, busAvailable: f.busAvailable,
    nearbyHospitals: Number(f.nearbyHospitals), nearbySchools: Number(f.nearbySchools),
  },
  greenSpaces: { nearbyParks: Number(f.nearbyParks), greenCoverPercent: Number(f.greenCoverPercent) },
});

// [field, label, min, max, integer?]
const NUMERIC = [
  ['latitude', 'Latitude', -90, 90],
  ['longitude', 'Longitude', -180, 180],
  ['aqi', 'AQI', 0, 500, true],
  ['historicalReports', 'Historical reports', 0, 10000, true],
  ['safety', 'Safety score', 0, 100, true],
  ['pricePerSqFt', 'Price per sq. ft.', 1, 1000000],
  ['averageMonthlyRent', 'Monthly rent', 0, 10000000],
  ['connectivity', 'Connectivity score', 0, 100, true],
  ['nearbyHospitals', 'Nearby hospitals', 0, 1000, true],
  ['nearbySchools', 'Nearby schools', 0, 1000, true],
  ['nearbyParks', 'Nearby parks', 0, 1000, true],
  ['greenCoverPercent', 'Green cover %', 0, 100],
];

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Name is required (min 2 characters)';
  if (!f.city.trim()) e.city = 'City is required';
  if (!f.state.trim()) e.state = 'State is required';
  for (const [k, label, min, max, int] of NUMERIC) {
    const raw = f[k];
    const n = Number(raw);
    if (raw === '' || raw === null || !Number.isFinite(n)) e[k] = `${label} is required`;
    else if (n < min || n > max) e[k] = `${label} must be between ${min} and ${max}`;
    else if (int && !Number.isInteger(n)) e[k] = `${label} must be a whole number`;
  }
  return e;
}

export default function LocalityForm({ open, locality, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(locality ? fromLocality(locality) : EMPTY);
      setErrors({});
      setServerError('');
    }
  }, [open, locality]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && !busy && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, busy, onClose]);

  if (!open) return null;

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(({ [k]: _removed, ...rest }) => rest);
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) {
      setServerError('Please fix the highlighted fields.');
      return;
    }
    setBusy(true);
    setServerError('');
    try {
      await onSubmit(toPayload(form));
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const input = (k, label, props = {}, hint) => (
    <div>
      <label htmlFor={`f-${k}`} className="label">{label}</label>
      <input id={`f-${k}`} className={`input ${errors[k] ? '!border-danger' : ''}`} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `f-${k}-error` : undefined} {...props} />
      {errors[k] ? <p id={`f-${k}-error`} className="field-error">{errors[k]}</p> : hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
  const numIn = (k, label, step = '1', hint) => input(k, label, { type: 'number', inputMode: 'decimal', step }, hint);
  const toggle = (k, label) => (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-[10px] border border-line bg-white px-3.5 py-3 text-sm font-medium text-ink">
      {label}
      <input type="checkbox" className="h-4 w-4 rounded accent-forest" checked={form[k]} onChange={set(k)} />
    </label>
  );
  // Called as a function (not <Group/>) so inputs keep focus across re-renders.
  const Group = ({ n, title, icon: Icon, children, cols = 'sm:grid-cols-2' }) => (
    <fieldset className="rounded-card border border-line bg-canvas/60 p-4 sm:p-5">
      <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-ink">
        <span className="num flex h-6 w-6 items-center justify-center rounded-full bg-forest text-[11px] text-white">{n}</span>
        <Icon className="h-4 w-4 text-muted" /> {title}
      </legend>
      <div className={`mt-2 grid gap-4 ${cols}`}>{children}</div>
    </fieldset>
  );
  const aqiNum = Number(form.aqi);
  const aqiValid = form.aqi !== '' && Number.isFinite(aqiNum) && aqiNum >= 0 && aqiNum <= 500;

  // Portalled to <body> so the overlay covers the whole viewport (see ConfirmDialog).
  return createPortal(
    <div className="fixed inset-0 z-[800] flex items-end justify-center bg-forest-deep/50 backdrop-blur-[2px] sm:items-center sm:p-4">
      <form onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="form-title" className="flex max-h-[95vh] w-full max-w-3xl flex-col rounded-t-[18px] bg-white shadow-pop animate-fade-up sm:rounded-[18px]">
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow">{locality ? 'Edit locality' : 'New locality'}</p>
            <h2 id="form-title" className="mt-1 font-display text-2xl text-ink">{locality ? locality.name : 'Add a locality'}</h2>
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="btn-icon h-9 w-9" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {serverError && <p className="rounded-[10px] bg-danger-bg px-4 py-3 text-sm text-danger-ink" role="alert">{serverError}</p>}

          {Group({ n: 1, title: 'Basic information', icon: Building2, cols: 'sm:grid-cols-3', children: (
            <>
              {input('name', 'Locality name', { maxLength: 80 })}
              {input('city', 'City', { maxLength: 60 })}
              {input('state', 'State', { maxLength: 60 })}
            </>
          ) })}

          <div className="grid gap-5 md:grid-cols-2">
            {Group({ n: 2, title: 'Air quality', icon: Wind, cols: '', children: (
              <>
                {numIn('aqi', 'AQI (0–500)')}
                <p className="flex items-center gap-2 text-sm text-muted">
                  Category: {aqiValid ? <Badge tone={aqiTone(aqiNum)}>{aqiCategory(aqiNum)}</Badge> : '—'}
                </p>
              </>
            ) })}
            {Group({ n: 3, title: 'Waterlogging', icon: Droplets, cols: '', children: (
              <>
                <div>
                  <label htmlFor="f-risk" className="label">Risk level</label>
                  <select id="f-risk" className="input" value={form.risk} onChange={set('risk')}>
                    <option value="LOW">Low</option>
                    <option value="MODERATE">Moderate</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                {numIn('historicalReports', 'Historical report count')}
              </>
            ) })}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {Group({ n: 4, title: 'Safety', icon: ShieldCheck, cols: '', children: numIn('safety', 'Safety score (0–100)', '1', 'Higher means safer.') })}
            {Group({ n: 5, title: 'Property', icon: IndianRupee, cols: '', children: (
              <>
                {numIn('pricePerSqFt', 'Price per sq. ft. (₹)', 'any')}
                {numIn('averageMonthlyRent', 'Average monthly rent (₹)', 'any')}
              </>
            ) })}
          </div>

          {Group({ n: 6, title: 'Connectivity', icon: TrainFront, cols: 'sm:grid-cols-3', children: (
            <>
              {numIn('connectivity', 'Connectivity score (0–100)')}
              {numIn('nearbyHospitals', 'Nearby hospitals')}
              {numIn('nearbySchools', 'Nearby schools')}
              {toggle('metroAvailable', 'Metro available')}
              {toggle('busAvailable', 'Bus available')}
            </>
          ) })}

          <div className="grid gap-5 md:grid-cols-2">
            {Group({ n: 7, title: 'Green spaces', icon: Trees, cols: '', children: (
              <>
                {numIn('nearbyParks', 'Nearby parks')}
                {numIn('greenCoverPercent', 'Green cover (%)', 'any')}
              </>
            ) })}
            {Group({ n: 8, title: 'Coordinates', icon: MapPin, cols: '', children: (
              <>
                {numIn('latitude', 'Latitude', 'any', 'Decimal degrees, e.g. 12.9716')}
                {numIn('longitude', 'Longitude', 'any', 'Decimal degrees, e.g. 77.5946')}
              </>
            ) })}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} {locality ? 'Save changes' : 'Add locality'}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}

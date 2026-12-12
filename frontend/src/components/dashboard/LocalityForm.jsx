import { useEffect, useState } from 'react';
import { X, Save } from 'lucide-react';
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

  const input = (k, label, props = {}) => (
    <div>
      <label htmlFor={`f-${k}`} className="label">{label}</label>
      <input id={`f-${k}`} className={`input ${errors[k] ? 'border-red-400' : ''}`} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <p className="field-error">{errors[k]}</p>}
    </div>
  );
  const numIn = (k, label, step = '1') => input(k, label, { type: 'number', inputMode: 'decimal', step });
  const Group = ({ title, children, cols = 'sm:grid-cols-2' }) => (
    <fieldset className="rounded-xl border border-slate-200 p-4">
      <legend className="px-1 text-sm font-semibold text-navy-900">{title}</legend>
      <div className={`grid gap-4 ${cols}`}>{children}</div>
    </fieldset>
  );
  const aqiNum = Number(form.aqi);
  const aqiValid = form.aqi !== '' && Number.isFinite(aqiNum) && aqiNum >= 0 && aqiNum <= 500;

  return (
    <div className="fixed inset-0 z-[800] flex items-end justify-center bg-navy-950/50 sm:items-center sm:p-4">
      <form onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="form-title" className="flex max-h-[95vh] w-full max-w-3xl flex-col rounded-t-2xl bg-white shadow-lift sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 id="form-title" className="text-lg font-bold">{locality ? `Edit ${locality.name}` : 'Add locality'}</h2>
          <button type="button" onClick={onClose} disabled={busy} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {serverError && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</p>}

          {Group({ title: 'Basic information', cols: 'sm:grid-cols-2 lg:grid-cols-3', children: (
            <>
              {input('name', 'Locality name', { maxLength: 80 })}
              {input('city', 'City', { maxLength: 60 })}
              {input('state', 'State', { maxLength: 60 })}
              {numIn('latitude', 'Latitude', 'any')}
              {numIn('longitude', 'Longitude', 'any')}
            </>
          ) })}

          <div className="grid gap-4 md:grid-cols-2">
            {Group({ title: 'Air quality', cols: '', children: (
              <>
                {numIn('aqi', 'AQI (0–500)')}
                <p className="text-sm text-slate-500">
                  Category (derived): {aqiValid ? <Badge tone={aqiTone(aqiNum)}>{aqiCategory(aqiNum)}</Badge> : '—'}
                </p>
              </>
            ) })}
            {Group({ title: 'Waterlogging', cols: '', children: (
              <>
                <div>
                  <label htmlFor="f-risk" className="label">Risk level</label>
                  <select id="f-risk" className="input" value={form.risk} onChange={set('risk')}>
                    <option value="LOW">LOW</option>
                    <option value="MODERATE">MODERATE</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>
                {numIn('historicalReports', 'Historical report count')}
              </>
            ) })}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {Group({ title: 'Safety', cols: '', children: numIn('safety', 'Safety score (0–100)') })}
            {Group({ title: 'Property', cols: '', children: (
              <>
                {numIn('pricePerSqFt', 'Price per sq. ft. (₹)', 'any')}
                {numIn('averageMonthlyRent', 'Average monthly rent (₹)', 'any')}
              </>
            ) })}
          </div>

          {Group({ title: 'Connectivity', cols: 'sm:grid-cols-2 lg:grid-cols-3', children: (
            <>
              {numIn('connectivity', 'Connectivity score (0–100)')}
              {numIn('nearbyHospitals', 'Nearby hospitals')}
              {numIn('nearbySchools', 'Nearby schools')}
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input type="checkbox" className="h-4 w-4 rounded accent-teal-600" checked={form.metroAvailable} onChange={set('metroAvailable')} /> Metro available
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input type="checkbox" className="h-4 w-4 rounded accent-teal-600" checked={form.busAvailable} onChange={set('busAvailable')} /> Bus available
              </label>
            </>
          ) })}

          {Group({ title: 'Green spaces', children: (
            <>
              {numIn('nearbyParks', 'Nearby parks')}
              {numIn('greenCoverPercent', 'Green cover (%)', 'any')}
            </>
          ) })}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-4">
          <button type="button" className="btn-outline" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn-accent" disabled={busy}>
            {busy ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} {locality ? 'Save changes' : 'Add locality'}
          </button>
        </div>
      </form>
    </div>
  );
}

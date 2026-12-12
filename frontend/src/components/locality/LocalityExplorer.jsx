import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import LocalityCard, { LocalityCardSkeleton } from './LocalityCard';
import { EmptyState } from '../common/ui';

export const FILTERS = [
  { key: 'all', label: 'All localities', test: () => true },
  { key: 'low-flood', label: 'Low waterlogging', test: (l) => l.waterlogging.risk === 'LOW' },
  { key: 'safe', label: 'High safety (≥ 80)', test: (l) => l.safety.score >= 80 },
  { key: 'affordable', label: 'Affordable (≤ ₹8,000)', test: (l) => l.property.pricePerSqFt <= 8000 },
  { key: 'connected', label: 'Good connectivity (≥ 75)', test: (l) => l.connectivity.score >= 75 },
];

export const SORTS = [
  { key: 'overall', label: 'Overall score', fn: (a, b) => b.scores.overall - a.scores.overall },
  { key: 'price-asc', label: 'Price: low to high', fn: (a, b) => a.property.pricePerSqFt - b.property.pricePerSqFt },
  { key: 'price-desc', label: 'Price: high to low', fn: (a, b) => b.property.pricePerSqFt - a.property.pricePerSqFt },
  { key: 'safety', label: 'Safety', fn: (a, b) => b.safety.score - a.safety.score },
  { key: 'aqi', label: 'AQI (cleanest first)', fn: (a, b) => a.airQuality.aqi - b.airQuality.aqi },
];

/** Search / filter / sort a list of localities. State lives in the URL so it is shareable. */
export default function LocalityExplorer({ localities, loading }) {
  const [params, setParams] = useSearchParams();
  const urlQ = params.get('q') || '';
  // Local state keeps typing responsive; the URL is synced after a short pause.
  const [q, setQ] = useState(urlQ);
  const [lastUrlQ, setLastUrlQ] = useState(urlQ);
  if (urlQ !== lastUrlQ) {
    // URL changed externally (e.g. top-bar search) – adopt it.
    setLastUrlQ(urlQ);
    setQ(urlQ);
  }
  useEffect(() => {
    if (q === urlQ) return undefined;
    const t = setTimeout(() => {
      const next = new URLSearchParams(window.location.search);
      if (q) next.set('q', q);
      else next.delete('q');
      setLastUrlQ(q);
      setParams(next, { replace: true });
    }, 250);
    return () => clearTimeout(t);
  }, [q, urlQ, setParams]);
  const filter = FILTERS.find((f) => f.key === params.get('filter')) || FILTERS[0];
  const sort = SORTS.find((s) => s.key === params.get('sort')) || SORTS[0];

  const update = (key, value, def) => {
    const next = new URLSearchParams(params);
    if (!value || value === def) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const visible = useMemo(() => {
    if (!localities) return [];
    const term = q.trim().toLowerCase();
    return localities
      .filter((l) => !term || l.name.toLowerCase().includes(term))
      .filter(filter.test)
      .sort(sort.fn);
  }, [localities, q, filter, sort]);

  const reset = () => {
    setQ('');
    setLastUrlQ('');
    setParams({}, { replace: true });
  };

  return (
    <div>
      <div className="card mb-5 flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by locality name…"
            className="input pl-9 pr-9"
            aria-label="Search by locality name"
          />
          {q && (
            <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Clear search">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
          <label htmlFor="sort" className="sr-only">Sort by</label>
          <select id="sort" value={sort.key} onChange={(e) => update('sort', e.target.value, 'overall')} className="input py-2.5 lg:w-52">
            {SORTS.map((s) => <option key={s.key} value={s.key}>Sort: {s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filters">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => update('filter', f.key, 'all')}
            aria-pressed={filter.key === f.key}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              filter.key === f.key ? 'bg-navy-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <LocalityCardSkeleton key={i} />)}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          title="No localities match"
          message={q ? `Nothing matched “${q}” with the current filter.` : "Try a different filter."}
          action={<button className="btn-outline" onClick={reset}>Clear search & filters</button>}
        />
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">Showing {visible.length} of {localities.length} localities</p>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((l) => <LocalityCard key={l._id} locality={l} />)}
          </div>
        </>
      )}
    </div>
  );
}

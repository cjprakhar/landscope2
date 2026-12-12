import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Search } from 'lucide-react';
import LocalityMap from '../components/map/LocalityMap';
import LocalityImage from '../components/locality/LocalityImage';
import { ErrorState, SampleDataNote } from '../components/common/ui';
import { AqiBadge } from '../components/locality/Indicators';
import { PageContainer } from '../components/layout/AppLayout';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { formatINR } from '../utils/format';
import { scoreTone, TONE } from '../utils/scoring';

const LEGEND = [['good', '75+'], ['brand', '60–74'], ['fair', '45–59'], ['bad', 'Below 45']];

/** Interactive map of every locality, with a searchable list (beside on desktop, below on mobile). */
export default function Explore() {
  const { data, loading, error, reload } = useAsync(() => localityService.list(), []);
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(null);
  const list = useMemo(
    () => (data || []).filter((l) => l.name.toLowerCase().includes(q.trim().toLowerCase())),
    [data, q]
  );

  return (
    <PageContainer>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="eyebrow">Map</p>
          <h1 className="display mt-3 text-[40px] sm:text-[56px]">See Bengaluru at a glance.</h1>
          <p className="mt-3 text-[17px] text-muted">Select a neighbourhood to fly to it. Marker colour and number show its overall score.</p>
        </div>
        <SampleDataNote />
      </header>

      {error ? (
        <div className="mt-8"><ErrorState message={error.message} onRetry={reload} /></div>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="card min-w-0 overflow-hidden" aria-label="Locality map">
            {loading ? (
              <div className="skeleton h-[420px] w-full rounded-none sm:h-[560px]" />
            ) : (
              <div className="h-[420px] sm:h-[560px]">
                <LocalityMap localities={list} focusId={focus?._id} flyTo={focus} height="100%" rounded={false} />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3 text-xs text-muted">
              <span className="font-semibold text-ink">Overall score</span>
              {LEGEND.map(([t, l]) => (
                <span key={t} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: TONE[t].hex }} />{l}</span>
              ))}
            </div>
          </section>

          <aside className="card flex min-w-0 flex-col p-4 lg:max-h-[610px]" aria-label="Neighbourhood list">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter neighbourhoods…" className="input pl-10" aria-label="Filter localities on map" />
            </div>
            <p className="mb-2 px-1 text-xs text-muted"><span className="num font-semibold text-ink">{list.length}</span> on the map</p>
            <ul className="-mx-1 flex-1 space-y-1 overflow-y-auto px-1">
              {loading && Array.from({ length: 6 }, (_, i) => <li key={i} className="skeleton h-16" />)}
              {!loading && list.length === 0 && <li className="px-2 py-8 text-center text-sm text-muted">No neighbourhoods match “{q}”.</li>}
              {list.map((l) => {
                const active = focus?._id === l._id;
                const tone = TONE[scoreTone(l.scores.overall)];
                return (
                  <li key={l._id}>
                    <div className={`group flex items-center gap-3 rounded-[12px] p-2 transition-colors ${active ? 'bg-forest-50 ring-1 ring-forest/20' : 'hover:bg-canvas'}`}>
                      <button type="button" onClick={() => setFocus(l)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`Show ${l.name} on the map`} aria-pressed={active}>
                        <LocalityImage locality={l} className="h-14 w-14 shrink-0 rounded-[10px]" sizes="56px" />
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-2 truncate text-sm font-semibold text-ink">
                            {l.name}
                            <span className="num rounded-full px-1.5 text-[11px] font-semibold text-white" style={{ background: tone.hex }}>{l.scores.overall}</span>
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <AqiBadge aqi={l.airQuality.aqi} />
                            <span className="num text-xs text-muted">{formatINR(l.property.pricePerSqFt)}/sq ft</span>
                          </div>
                        </div>
                      </button>
                      <Link to={`/localities/${l.slug}`} className="btn-icon h-9 w-9 shrink-0" aria-label={`Open ${l.name} details`} title="Open details">
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 flex items-start gap-1.5 border-t border-line px-1 pt-3 text-xs text-muted"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Marker positions are approximate locality centres.</p>
          </aside>
        </div>
      )}
    </PageContainer>
  );
}

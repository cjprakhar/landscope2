import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import LocalityMap from '../components/map/LocalityMap';
import { ErrorState, SampleDataNote, ScoreRing } from '../components/common/ui';
import { AqiBadge } from '../components/locality/Indicators';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { scoreTone, TONE } from '../utils/scoring';

/** Interactive map of every locality, with a searchable side list. */
export default function Explore() {
  const { data, loading, error, reload } = useAsync(() => localityService.list(), []);
  const [q, setQ] = useState('');
  const list = useMemo(
    () => (data || []).filter((l) => l.name.toLowerCase().includes(q.trim().toLowerCase())),
    [data, q]
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-teal-700">Explore</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Locality map</h1>
        <p className="mt-1 text-slate-500">Click a marker for quick stats. Marker colour and number show the overall score.</p>
      </div>
      <SampleDataNote />

      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="card min-w-0 p-2">
            {loading ? <div className="skeleton h-[520px] w-full" /> : <LocalityMap localities={list} height={520} />}
            <div className="flex flex-wrap items-center gap-4 px-3 py-2 text-xs text-slate-500">
              <span className="font-medium">Overall score:</span>
              {[['emerald', '75+'], ['teal', '60–74'], ['amber', '45–59'], ['red', '< 45']].map(([t, l]) => (
                <span key={t} className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{ background: TONE[t].hex }} />{l}</span>
              ))}
            </div>
          </div>

          <aside className="card flex flex-col p-4 lg:max-h-[580px]">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter localities…" className="input pl-9" aria-label="Filter localities on map" />
            </div>
            <ul className="-mx-2 flex-1 space-y-1 overflow-y-auto">
              {loading && Array.from({ length: 6 }, (_, i) => <li key={i} className="skeleton mx-2 h-14" />)}
              {!loading && list.length === 0 && <li className="px-2 py-6 text-center text-sm text-slate-500">No localities match “{q}”.</li>}
              {list.map((l) => (
                <li key={l._id}>
                  <Link to={`/localities/${l.slug}`} className="group flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50">
                    <ScoreRing score={l.scores.overall} tone={scoreTone(l.scores.overall)} size={40} stroke={4} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">{l.name}</p>
                      <AqiBadge aqi={l.airQuality.aqi} />
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-teal-600" />
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}

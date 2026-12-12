import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Map as MapIcon, GitCompareArrows } from 'lucide-react';
import LocalityExplorer from '../components/locality/LocalityExplorer';
import { RankingChart } from '../components/charts/Charts';
import { ErrorState, InfoTip, SampleDataNote, SectionHeader } from '../components/common/ui';
import { PageContainer } from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { formatINR } from '../utils/format';
import { SCORE_DISCLAIMER } from '../utils/scoring';

/** All summary values are derived from the records returned by the API. */
function summarize(list) {
  if (!list?.length) return null;
  const by = (fn) => list.reduce((best, l) => (fn(l, best) ? l : best));
  return {
    total: list.length,
    avgSafety: Math.round(list.reduce((s, l) => s + l.safety.score, 0) / list.length),
    cleanest: by((l, b) => l.airQuality.aqi < b.airQuality.aqi),
    cheapest: by((l, b) => l.property.pricePerSqFt < b.property.pricePerSqFt),
    best: by((l, b) => l.scores.overall > b.scores.overall),
  };
}

function Metric({ label, value, sub, to, className = '' }) {
  const body = (
    <>
      <p className="text-[11px] uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 break-words font-display text-[22px] leading-tight text-ink sm:text-[26px]">{value}</p>
      <p className="num mt-0.5 truncate text-xs text-muted">{sub}</p>
    </>
  );
  return to ? <Link to={to} className={`block bg-white px-4 py-5 transition hover:bg-forest-50 sm:px-5 ${className}`}>{body}</Link> : <div className={`bg-white px-4 py-5 sm:px-5 ${className}`}>{body}</div>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => localityService.list(), []);
  const s = useMemo(() => summarize(data), [data]);

  return (
    <PageContainer>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Welcome back, {user.name.split(' ')[0]}</p>
          <h1 className="display mt-3 text-5xl sm:text-6xl">Explore Bengaluru.</h1>
          <p className="mt-3 text-[17px] text-muted">Understand the places you could call home.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/localities" className="btn-secondary"><MapIcon className="h-4 w-4" /> Map view</Link>
          <Link to="/compare" className="btn-primary"><GitCompareArrows className="h-4 w-4" /> Compare</Link>
        </div>
      </header>

      {error ? (
        <div className="mt-8"><ErrorState message={error.message} onRetry={reload} /></div>
      ) : (
        <>
          <section aria-label="Summary statistics" className="mt-8">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line lg:grid-cols-5">
              {loading || !s ? (
                Array.from({ length: 5 }, (_, i) => <div key={i} className="bg-white px-5 py-5"><div className="skeleton h-3 w-20" /><div className="skeleton mt-3 h-7 w-28" /></div>)
              ) : (
                <>
                  <Metric label="Neighbourhoods" value={s.total} sub="in the current dataset" />
                  <Metric label="Average safety" value={`${s.avgSafety}/100`} sub="across all localities" />
                  <Metric label="Lowest AQI" value={s.cleanest.name} sub={`AQI ${s.cleanest.airQuality.aqi}`} to={`/localities/${s.cleanest.slug}`} />
                  <Metric label="Most affordable" value={s.cheapest.name} sub={`${formatINR(s.cheapest.property.pricePerSqFt)} / sq. ft.`} to={`/localities/${s.cheapest.slug}`} />
                  <Metric label="Highest score" value={s.best.name} sub={`${s.best.scores.overall} / 100 overall`} to={`/localities/${s.best.slug}`} className="col-span-2 lg:col-span-1" />
                </>
              )}
            </div>
            <SampleDataNote className="mt-3" />
          </section>

          <section className="mt-10" aria-label="All neighbourhoods">
            <LocalityExplorer localities={data} loading={loading} />
          </section>

          {data?.length > 0 && (
            <section className="card mt-10 p-5 sm:p-6">
              <SectionHeader
                title={<span className="flex items-center gap-1.5">Overall scores at a glance <InfoTip text={SCORE_DISCLAIMER} /></span>}
                subtitle="Weighted: air 20%, safety 20%; waterlogging, affordability, connectivity and green spaces 15% each."
              />
              <RankingChart localities={data} value={(l) => l.scores.overall} name="Overall score" suffix="/100" />
            </section>
          )}
        </>
      )}
    </PageContainer>
  );
}

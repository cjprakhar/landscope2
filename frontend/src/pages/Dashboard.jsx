import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Wind, IndianRupee, Trophy, Map as MapIcon } from 'lucide-react';
import StatCard, { StatCardSkeleton } from '../components/dashboard/StatCard';
import LocalityExplorer from '../components/locality/LocalityExplorer';
import { RankingChart } from '../components/charts/Charts';
import { ErrorState, InfoTip, SampleDataNote, SectionHeader } from '../components/common/ui';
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

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => localityService.list(), []);
  const s = useMemo(() => summarize(data), [data]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-teal-700">Dashboard</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Hello, {user.name.split(' ')[0]}</h1>
          <p className="mt-1 text-slate-500">Here&apos;s how Bengaluru&apos;s localities compare in the current dataset.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/localities" className="btn-outline"><MapIcon className="h-4 w-4" /> Map view</Link>
          <Link to="/compare" className="btn-primary">Compare localities</Link>
        </div>
      </div>

      <SampleDataNote />

      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {loading || !s ? (
              Array.from({ length: 5 }, (_, i) => <StatCardSkeleton key={i} />)
            ) : (
              <>
                <StatCard icon={Building2} label="Total localities" value={s.total} hint="In the current dataset" />
                <StatCard icon={ShieldCheck} label="Average safety" value={`${s.avgSafety}/100`} hint="Across all localities" accent="bg-emerald-50 text-emerald-600" />
                <StatCard icon={Wind} label="Lowest AQI" value={s.cleanest.name} hint={`AQI ${s.cleanest.airQuality.aqi}`} accent="bg-sky-50 text-sky-600" to={`/localities/${s.cleanest.slug}`} />
                <StatCard icon={IndianRupee} label="Most affordable" value={s.cheapest.name} hint={`${formatINR(s.cheapest.property.pricePerSqFt)} / sq. ft.`} accent="bg-amber-50 text-amber-600" to={`/localities/${s.cheapest.slug}`} />
                <StatCard icon={Trophy} label="Best overall" value={s.best.name} hint={`Score ${s.best.scores.overall}/100`} accent="bg-teal-50 text-teal-600" to={`/localities/${s.best.slug}`} />
              </>
            )}
          </div>

          {data?.length > 0 && (
            <section className="card p-5">
              <SectionHeader
                title={<span className="flex items-center gap-2">Overall locality scores <InfoTip text={SCORE_DISCLAIMER} /></span>}
                subtitle="Weighted: air 20%, safety 20%, waterlogging, affordability, connectivity and green spaces 15% each"
              />
              <RankingChart localities={data} value={(l) => l.scores.overall} name="Overall score" suffix="/100" />
            </section>
          )}

          <section>
            <SectionHeader title="All localities" subtitle="Search, filter and sort. Click a card for full details." />
            <LocalityExplorer localities={data} loading={loading} />
          </section>
        </>
      )}
    </div>
  );
}

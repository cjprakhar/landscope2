import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, GitCompareArrows, MapPin, SearchX } from 'lucide-react';
import ParameterCards from '../components/locality/ParameterCards';
import { FavoriteButton } from '../components/locality/Indicators';
import LocalityMap from '../components/map/LocalityMap';
import { RankingChart, ScoreBreakdownChart } from '../components/charts/Charts';
import { EmptyState, ErrorState, InfoTip, PageLoader, SampleDataNote, ScoreRing, SectionHeader } from '../components/common/ui';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { SCORE_DISCLAIMER, SCORE_PARTS, scoreLabel, scoreTone } from '../utils/scoring';
import { formatDate } from '../utils/format';

export default function LocalityDetails() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useAsync(
    () => Promise.all([localityService.get(slug), localityService.list()]).then(([locality, all]) => ({ locality, all })),
    [slug]
  );

  if (loading) return <PageLoader label="Loading locality…" />;
  if (error?.status === 404) {
    return (
      <EmptyState
        icon={SearchX}
        title="Locality not found"
        message={`We couldn't find a locality called “${slug}”. It may have been removed.`}
        action={<Link to="/dashboard" className="btn-primary">Back to dashboard</Link>}
      />
    );
  }
  if (error) return <ErrorState message={error.message} onRetry={reload} />;

  const { locality: l, all } = data;

  return (
    <div className="space-y-6">
      <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-navy-900">
        <ArrowLeft className="h-4 w-4" /> All localities
      </Link>

      <header className="card flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center">
        <ScoreRing score={l.scores.overall} tone={scoreTone(l.scores.overall)} size={88} stroke={8} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold">{l.name}</h1>
          <p className="mt-1 flex items-center gap-1 text-slate-500"><MapPin className="h-4 w-4" /> {l.city}, {l.state}</p>
          <p className="mt-2 flex items-center gap-1 text-sm text-slate-600">
            Overall score <b className="text-navy-900">{l.scores.overall}/100</b> · {scoreLabel(l.scores.overall)}
            <InfoTip text={SCORE_DISCLAIMER} />
          </p>
        </div>
        <div className="flex gap-2">
          <FavoriteButton locality={l} variant="button" />
          <Link to={`/compare?first=${l.slug}`} className="btn-primary"><GitCompareArrows className="h-4 w-4" /> Compare</Link>
        </div>
      </header>

      <SampleDataNote />

      <ParameterCards locality={l} />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <SectionHeader title="Parameter scores" subtitle="Each component normalised to 0–100 (weight in brackets)" />
          <ScoreBreakdownChart scores={l.scores} />
          <details className="mt-3 text-xs text-slate-500">
            <summary className="cursor-pointer font-medium text-slate-600">How is this calculated?</summary>
            <ul className="mt-2 space-y-1">
              {SCORE_PARTS.map((p) => <li key={p.key}><b>{p.label}</b> ({p.weight}%): {p.formula}</li>)}
            </ul>
            <p className="mt-2">{SCORE_DISCLAIMER}</p>
          </details>
        </section>
        <section className="card p-5">
          <SectionHeader title="Performance overview" subtitle={`${l.name} (highlighted) against all localities – overall score`} />
          <RankingChart localities={all} value={(x) => x.scores.overall} highlightId={l._id} name="Overall score" suffix="/100" height={300} />
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <SectionHeader title="Green-space statistics" subtitle="Green cover % across localities" />
          <RankingChart localities={all} value={(x) => x.greenSpaces.greenCoverPercent} highlightId={l._id} name="Green cover" suffix="%" height={280} />
        </section>
        <section className="card p-5">
          <SectionHeader title="Location" subtitle="Approximate coordinates for demonstration" />
          <LocalityMap localities={[l]} focusId={l._id} height={300} showLinks={false} />
          <p className="mt-2 text-xs text-slate-400">
            {l.latitude.toFixed(4)}, {l.longitude.toFixed(4)} · Last updated {formatDate(l.updatedAt)}
          </p>
        </section>
      </div>
    </div>
  );
}

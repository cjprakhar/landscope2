import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, GitCompareArrows, MapPin, SearchX } from 'lucide-react';
import ParameterCards, { QuickMetrics } from '../components/locality/ParameterCards';
import { FavoriteButton } from '../components/locality/Indicators';
import LocalityImage from '../components/locality/LocalityImage';
import LocalityCard from '../components/locality/LocalityCard';
import LocalityMap from '../components/map/LocalityMap';
import { RankingChart, ScoreBreakdownChart } from '../components/charts/Charts';
import { EmptyState, ErrorState, InfoTip, PageLoader, SampleDataNote, ScoreRing, SectionHeader, SectionHeading } from '../components/common/ui';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { SCORE_DISCLAIMER, SCORE_PARTS, scoreLabel, scoreTone } from '../utils/scoring';
import { localityImage } from '../utils/localityImages';
import { formatDate } from '../utils/format';

export default function LocalityDetails() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useAsync(
    () => Promise.all([localityService.get(slug), localityService.list()]).then(([locality, all]) => ({ locality, all })),
    [slug]
  );

  // Related: the three localities with the closest overall score.
  const related = useMemo(() => {
    if (!data) return [];
    const { locality: l, all } = data;
    return all
      .filter((x) => x._id !== l._id)
      .sort((a, b) => Math.abs(a.scores.overall - l.scores.overall) - Math.abs(b.scores.overall - l.scores.overall))
      .slice(0, 3);
  }, [data]);

  if (loading) return <PageLoader label="Loading neighbourhood…" />;
  if (error?.status === 404) {
    return (
      <div className="page py-12">
        <EmptyState icon={SearchX} title="Neighbourhood not found" message={`We couldn't find “${slug}”. It may have been renamed or removed.`} action={<Link to="/dashboard" className="btn-primary">Back to Explore</Link>} />
      </div>
    );
  }
  if (error) return <div className="page py-12"><ErrorState message={error.message} onRetry={reload} /></div>;

  const { locality: l, all } = data;
  const credit = localityImage(l.slug).credit;

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="page pt-6">
        <Link to="/dashboard" className="btn-text -ml-2 mb-4 text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All neighbourhoods</Link>
        <div className="relative overflow-hidden rounded-[20px]">
          <LocalityImage locality={l} priority sizes="(min-width: 1280px) 1240px, 100vw" className="aspect-[4/3] sm:aspect-[21/9]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-8">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-white/85"><MapPin className="h-4 w-4" /> {l.city}, {l.state}</p>
              <h1 className="display mt-1 text-5xl !text-white sm:text-7xl">{l.name}</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 rounded-card bg-white/95 py-2 pl-2 pr-4 backdrop-blur">
                <ScoreRing score={l.scores.overall} tone={scoreTone(l.scores.overall)} size={52} />
                <div>
                  <p className="flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-muted">Overall <InfoTip text={SCORE_DISCLAIMER} /></p>
                  <p className="text-sm font-semibold text-ink">{scoreLabel(l.scores.overall)}</p>
                </div>
              </div>
            </div>
          </div>
          {credit && <p className="absolute right-3 top-3 rounded-md bg-black/45 px-2 py-1 text-[10px] text-white/90 backdrop-blur-sm">Photo: {credit.author} · {credit.license}</p>}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <SampleDataNote />
          <div className="flex gap-2">
            <FavoriteButton locality={l} variant="button" />
            <Link to={`/compare?first=${l.slug}`} className="btn-primary"><GitCompareArrows className="h-4 w-4" /> Compare</Link>
          </div>
        </div>
      </section>

      <section className="page mt-6" aria-label="Quick metrics"><QuickMetrics locality={l} /></section>

      <section className="page mt-14">
        <SectionHeading eyebrow="The six indicators" title={`Living in ${l.name}`} subtitle="Each indicator below comes from LandScope's illustrative sample dataset." />
        <ParameterCards locality={l} />
      </section>

      <section className="page mt-14 grid gap-5 lg:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <SectionHeader title="Score breakdown" subtitle="Each component normalised to 0–100" />
          <ScoreBreakdownChart scores={l.scores} />
          <details className="group mt-3 text-sm text-muted">
            <summary className="cursor-pointer font-medium text-forest">How is the overall score calculated?</summary>
            <ul className="mt-2 space-y-1 text-xs">
              {SCORE_PARTS.map((p) => <li key={p.key}><span className="font-semibold text-ink">{p.label}</span> ({p.weight}%): {p.formula}</li>)}
            </ul>
            <p className="mt-2 text-xs">{SCORE_DISCLAIMER}</p>
          </details>
        </div>
        <div className="card p-5 sm:p-6">
          <SectionHeader title="How it ranks" subtitle={`Overall score — ${l.name} highlighted`} />
          <RankingChart localities={all} value={(x) => x.scores.overall} highlightId={l._id} name="Overall score" suffix="/100" height={300} />
        </div>
        <div className="card p-5 sm:p-6">
          <SectionHeader title="Green cover across Bengaluru" subtitle={`Estimated green cover % — ${l.name} highlighted`} />
          <RankingChart localities={all} value={(x) => x.greenSpaces.greenCoverPercent} highlightId={l._id} name="Green cover" suffix="%" height={280} />
        </div>
        <div className="card p-5 sm:p-6">
          <SectionHeader title="Location" subtitle="Approximate coordinates for demonstration" />
          <LocalityMap localities={[l]} focusId={l._id} height={280} showLinks={false} />
          <p className="num mt-2 text-xs text-muted">{l.latitude.toFixed(4)}, {l.longitude.toFixed(4)} · Data updated {formatDate(l.updatedAt)}</p>
        </div>
      </section>

      {related.length > 0 && (
        <section className="page mt-16">
          <SectionHeading eyebrow="Keep exploring" title="Similar neighbourhoods" subtitle="Localities with the closest overall score." action={<Link to="/dashboard" className="btn-secondary">All neighbourhoods <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => <LocalityCard key={r._id} locality={r} compact />)}
          </div>
        </section>
      )}
    </div>
  );
}

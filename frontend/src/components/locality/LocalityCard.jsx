import { Link } from 'react-router-dom';
import { ArrowRight, GitCompareArrows, MapPin, ShieldCheck, IndianRupee } from 'lucide-react';
import { ScoreRing } from '../common/ui';
import { AqiBadge, FavoriteButton, RiskBadge } from './Indicators';
import { formatINR } from '../../utils/format';
import { scoreLabel, scoreTone } from '../../utils/scoring';

export default function LocalityCard({ locality }) {
  const l = locality;
  return (
    <article className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start gap-4">
        <ScoreRing score={l.scores.overall} tone={scoreTone(l.scores.overall)} size={58} />
        <div className="min-w-0 flex-1">
          <Link to={`/localities/${l.slug}`} className="block truncate text-lg font-bold text-navy-900 hover:text-teal-700">
            {l.name}
          </Link>
          <p className="flex items-center gap-1 text-sm text-slate-500">
            <MapPin className="h-3.5 w-3.5" /> {l.city}, {l.state}
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-400">{scoreLabel(l.scores.overall)} overall</p>
        </div>
        <FavoriteButton locality={l} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <AqiBadge aqi={l.airQuality.aqi} />
        <RiskBadge risk={l.waterlogging.risk} prefix="Flood risk " />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm">
        <div>
          <dt className="flex items-center gap-1 text-xs text-slate-500"><ShieldCheck className="h-3.5 w-3.5" /> Safety</dt>
          <dd className="font-semibold text-navy-900">{l.safety.score}<span className="text-slate-400">/100</span></dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-xs text-slate-500"><IndianRupee className="h-3.5 w-3.5" /> Price</dt>
          <dd className="font-semibold text-navy-900">{formatINR(l.property.pricePerSqFt)}<span className="text-xs font-normal text-slate-400"> /sq. ft.</span></dd>
        </div>
      </dl>

      <div className="mt-4 flex gap-2 pt-1">
        <Link to={`/localities/${l.slug}`} className="btn-primary flex-1 py-2">
          View details <ArrowRight className="h-4 w-4" />
        </Link>
        <Link to={`/compare?first=${l.slug}`} className="btn-outline py-2" title={`Compare ${l.name}`}>
          <GitCompareArrows className="h-4 w-4" /> <span className="hidden sm:inline">Compare</span>
        </Link>
      </div>
    </article>
  );
}

export function LocalityCardSkeleton() {
  return (
    <div className="card p-5">
      <div className="flex gap-4">
        <div className="skeleton h-14 w-14 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-5 w-2/3" />
          <div className="skeleton h-4 w-1/2" />
        </div>
      </div>
      <div className="skeleton mt-4 h-6 w-3/4" />
      <div className="skeleton mt-4 h-16 w-full" />
      <div className="skeleton mt-4 h-10 w-full" />
    </div>
  );
}

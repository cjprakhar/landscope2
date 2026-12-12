import { Link } from 'react-router-dom';
import { ArrowUpRight, GitCompareArrows, MapPin } from 'lucide-react';
import LocalityImage from './LocalityImage';
import { AqiBadge, FavoriteButton, RiskBadge } from './Indicators';
import { formatINR } from '../../utils/format';
import { scoreLabel, scoreTone, TONE } from '../../utils/scoring';

function ScorePill({ score }) {
  return (
    <span className="flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1 pr-3 shadow-card backdrop-blur">
      <span className="num flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: TONE[scoreTone(score)].hex }}>
        {score}
      </span>
      <span className="text-xs font-medium text-ink">{scoreLabel(score)}</span>
    </span>
  );
}

/** Photo-led locality card used on the dashboard, favourites and landing page. */
export default function LocalityCard({ locality, compact = false }) {
  const l = locality;
  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <Link to={`/localities/${l.slug}`} className="zoom-img block" aria-label={`${l.name} – view details`}>
        <LocalityImage locality={l} className="aspect-[3/2]" sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
          <div className="absolute left-3 top-3"><ScorePill score={l.scores.overall} /></div>
        </LocalityImage>
      </Link>
      <div className="relative flex flex-1 flex-col p-5">
        <div className="absolute -top-5 right-4"><FavoriteButton locality={l} variant="overlay" /></div>
        <div className="flex items-start justify-between gap-3 pr-10">
          <div className="min-w-0">
            <h3 className="truncate font-display text-[26px] leading-tight">
              <Link to={`/localities/${l.slug}`} className="hover:text-forest">{l.name}</Link>
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted"><MapPin className="h-3.5 w-3.5" /> {l.city}, {l.state}</p>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-3 divide-x divide-line rounded-[10px] border border-line text-center">
          <div className="px-2 py-2.5">
            <dt className="text-[11px] uppercase tracking-wide text-muted">Price</dt>
            <dd className="num mt-0.5 text-sm font-semibold text-ink">{formatINR(l.property.pricePerSqFt)}<span className="font-normal text-muted">/ft²</span></dd>
          </div>
          <div className="px-2 py-2.5">
            <dt className="text-[11px] uppercase tracking-wide text-muted">Safety</dt>
            <dd className="num mt-0.5 text-sm font-semibold text-ink">{l.safety.score}<span className="font-normal text-muted">/100</span></dd>
          </div>
          <div className="px-2 py-2.5">
            <dt className="text-[11px] uppercase tracking-wide text-muted">AQI</dt>
            <dd className="num mt-0.5 text-sm font-semibold text-ink">{l.airQuality.aqi}</dd>
          </div>
        </dl>

        {!compact && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <AqiBadge aqi={l.airQuality.aqi} showValue={false} />
            <RiskBadge risk={l.waterlogging.risk} prefix="Flood risk: " />
          </div>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <Link to={`/localities/${l.slug}`} className="btn-primary flex-1">
            View details <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link to={`/compare?first=${l.slug}`} className="btn-secondary" aria-label={`Compare ${l.name}`} title={`Compare ${l.name}`}>
            <GitCompareArrows className="h-4 w-4" /> <span className="hidden sm:inline">Compare</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function LocalityCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[3/2] rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-7 w-2/3" />
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-14 w-full" />
        <div className="skeleton h-10 w-full" />
      </div>
    </div>
  );
}

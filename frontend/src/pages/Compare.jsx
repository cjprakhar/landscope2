import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight, ArrowUpRight, Check, GitCompareArrows, Wind, Droplets, ShieldCheck, IndianRupee, Home, TrainFront, Bus,
  Hospital, School, Trees, Leaf, Trophy, Scale,
} from 'lucide-react';
import SearchableSelect from '../components/common/SearchableSelect';
import LocalityImage from '../components/locality/LocalityImage';
import { CompareBarChart, CompareRadarChart } from '../components/charts/Charts';
import { SERIES } from '../utils/chartColors';
import { EmptyState, ErrorState, PageLoader, SampleDataNote, SectionHeader, Spinner } from '../components/common/ui';
import { FavoriteButton, RiskBadge } from '../components/locality/Indicators';
import { PageContainer } from '../components/layout/AppLayout';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { formatINR } from '../utils/format';
import { aqiCategory, SCORE_DISCLAIMER, scoreLabel } from '../utils/scoring';

const yesNo = (v) => (v ? 'Available' : 'Not available');
const boolWinner = (a, b) => (a === b ? 'tie' : a ? 'first' : 'second');

/**
 * Rows of the comparison table. `winKey` reads the backend's `winners` map;
 * metro/bus are booleans compared locally (available beats not available).
 */
const ROWS = [
  { label: 'Air quality', icon: Wind, winKey: 'aqi', theme: 'air quality', hint: 'Lower AQI is better', render: (l) => <span className="flex flex-col leading-tight"><span className="num">AQI {l.airQuality.aqi}</span><span className="text-xs text-muted">{aqiCategory(l.airQuality.aqi)}</span></span> },
  { label: 'Waterlogging risk', icon: Droplets, winKey: 'waterlogging', theme: 'flood risk', hint: 'Lower risk is better', render: (l) => <span className="flex flex-wrap items-center gap-2"><RiskBadge risk={l.waterlogging.risk} /><span className="num text-xs text-muted">{l.waterlogging.historicalReports} reports</span></span> },
  { label: 'Safety', icon: ShieldCheck, winKey: 'safety', theme: 'safety', hint: 'Higher is better', render: (l) => <span className="num">{l.safety.score}/100</span> },
  { label: 'Price per sq. ft.', icon: IndianRupee, winKey: 'pricePerSqFt', theme: 'property prices', hint: 'Lower is more affordable', render: (l) => <span className="num">{formatINR(l.property.pricePerSqFt)}</span> },
  { label: 'Monthly rent', icon: Home, winKey: 'averageMonthlyRent', theme: 'rent', hint: 'Lower is more affordable', render: (l) => <span className="num">{formatINR(l.property.averageMonthlyRent)}</span> },
  { label: 'Connectivity', icon: TrainFront, winKey: 'connectivity', theme: 'connectivity', hint: 'Higher is better', render: (l) => <span className="num">{l.connectivity.score}/100</span> },
  { label: 'Metro', icon: TrainFront, bool: (l) => l.connectivity.metroAvailable, theme: 'metro access', hint: 'Nearby metro station', render: (l) => yesNo(l.connectivity.metroAvailable) },
  { label: 'Bus', icon: Bus, bool: (l) => l.connectivity.busAvailable, theme: 'bus access', hint: 'Bus service', render: (l) => yesNo(l.connectivity.busAvailable) },
  { label: 'Nearby hospitals', icon: Hospital, winKey: 'nearbyHospitals', theme: 'hospitals nearby', hint: 'More is better', render: (l) => <span className="num">{l.connectivity.nearbyHospitals}</span> },
  { label: 'Nearby schools', icon: School, winKey: 'nearbySchools', theme: 'schools nearby', hint: 'More is better', render: (l) => <span className="num">{l.connectivity.nearbySchools}</span> },
  { label: 'Nearby parks', icon: Trees, winKey: 'nearbyParks', theme: 'parks', hint: 'More is better', render: (l) => <span className="num">{l.greenSpaces.nearbyParks}</span> },
  { label: 'Green cover', icon: Leaf, winKey: 'greenCoverPercent', theme: 'green cover', hint: 'More is better', render: (l) => <span className="num">{l.greenSpaces.greenCoverPercent}%</span> },
  { label: 'Overall score', icon: Trophy, winKey: 'overall', hint: 'Weighted composite', render: (l) => <span className="num font-semibold">{l.scores.overall}/100</span> },
];

const winnerOf = (row, result) => (row.bool ? boolWinner(row.bool(result.first), row.bool(result.second)) : result.winners[row.winKey]);

const joinList = (items) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

/** Builds a factual summary purely from the comparison results. */
function buildConclusion(result) {
  const a = result.first;
  const b = result.second;
  const themed = ROWS.filter((r) => r.theme);
  const lead = { first: [], second: [], tie: [] };
  for (const r of themed) lead[winnerOf(r, result)].push(r.theme);

  const parts = [];
  if (lead.first.length && lead.second.length) {
    parts.push(`In this sample dataset, ${a.name} performs better on ${joinList(lead.first)}, while ${b.name} leads on ${joinList(lead.second)}.`);
  } else if (lead.first.length || lead.second.length) {
    const [w, l, list] = lead.first.length ? [a, b, lead.first] : [b, a, lead.second];
    parts.push(`In this sample dataset, ${w.name} matches or beats ${l.name} on every compared metric, leading on ${joinList(list)}.`);
  } else {
    parts.push(`${a.name} and ${b.name} are level on every compared metric in this sample dataset.`);
  }
  if (lead.tie.length) parts.push(`They are level on ${joinList(lead.tie)}.`);
  const o = result.winners.overall;
  parts.push(
    o === 'tie'
      ? `Both have the same overall score (${a.scores.overall}).`
      : `${o === 'first' ? a.name : b.name} has the higher overall score (${Math.max(a.scores.overall, b.scores.overall)} vs ${Math.min(a.scores.overall, b.scores.overall)}), but the fixed weighting is only one way to look at it.`
  );
  return { text: parts.join(' '), counts: { first: lead.first.length, second: lead.second.length, tie: lead.tie.length, total: themed.length } };
}

function ValueCell({ winner, side, color, children }) {
  const won = winner === side;
  return (
    <div className={`flex min-h-[48px] min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] px-3 py-2.5 text-sm text-ink ${won ? 'bg-success-bg ring-1 ring-inset ring-success/25' : 'bg-canvas'}`}>
      <span className="h-6 w-[3px] shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />
      <span className="min-w-0 flex-1 break-words">{children}</span>
      {won && (
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-success" title="Better">
          <Check className="h-3.5 w-3.5" /><span className="sr-only sm:not-sr-only">Better</span>
        </span>
      )}
      {winner === 'tie' && <span className="shrink-0 text-xs text-muted">Level</span>}
    </div>
  );
}

function SideCard({ l, color, label }) {
  return (
    <article className="card overflow-hidden">
      <Link to={`/localities/${l.slug}`} className="zoom-img block">
        <LocalityImage locality={l} className="aspect-[16/9]" sizes="(min-width: 768px) 600px, 100vw">
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90"><span className="h-2 w-2 rounded-full" style={{ background: color }} /> {label}</p>
              <h2 className="display truncate text-3xl !text-white sm:text-4xl">{l.name}</h2>
            </div>
            <div className="shrink-0 rounded-[10px] bg-white/95 px-3 py-2 text-center">
              <p className="num text-2xl font-semibold leading-none text-ink">{l.scores.overall}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wide text-muted">{scoreLabel(l.scores.overall)}</p>
            </div>
          </div>
        </LocalityImage>
      </Link>
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <Link to={`/localities/${l.slug}`} className="btn-text text-sm">Full profile <ArrowUpRight className="h-4 w-4" /></Link>
        <FavoriteButton locality={l} />
      </div>
    </article>
  );
}

export default function Compare() {
  const [params, setParams] = useSearchParams();
  const first = params.get('first') || '';
  const second = params.get('second') || '';
  const { data: all, loading: listLoading, error: listError, reload } = useAsync(() => localityService.list({ sort: 'name' }), []);

  const [result, setResult] = useState(null);
  const [cmpError, setCmpError] = useState(null);
  const [cmpLoading, setCmpLoading] = useState(false);

  useEffect(() => {
    if (!first || !second || first === second) {
      setResult(null);
      setCmpError(null);
      return undefined;
    }
    let active = true;
    setCmpLoading(true);
    setCmpError(null);
    localityService
      .compare(first, second)
      .then((r) => active && setResult(r))
      .catch((e) => active && (setCmpError(e), setResult(null)))
      .finally(() => active && setCmpLoading(false));
    return () => {
      active = false;
    };
  }, [first, second]);

  const setSide = (key, value) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
  };
  const swap = () => {
    const next = new URLSearchParams();
    if (second) next.set('first', second);
    if (first) next.set('second', first);
    setParams(next, { replace: true });
  };

  const options = useMemo(() => (all || []).map((l) => ({ value: l.slug, label: l.name, sublabel: `score ${l.scores.overall}` })), [all]);
  const conclusion = useMemo(() => (result ? buildConclusion(result) : null), [result]);

  if (listLoading) return <PageLoader label="Loading neighbourhoods…" />;
  if (listError) return <PageContainer><ErrorState message={listError.message} onRetry={reload} /></PageContainer>;

  const a = result?.first;
  const b = result?.second;

  return (
    <PageContainer>
      <header className="max-w-3xl">
        <p className="eyebrow">Compare</p>
        <h1 className="display mt-3 text-[40px] sm:text-6xl">Two neighbourhoods. One clearer decision.</h1>
        <p className="mt-3 text-[17px] text-muted">Compare the details that matter before choosing where to live.</p>
      </header>

      <div className="card mt-8 grid items-end gap-4 p-4 sm:p-5 md:grid-cols-[1fr_auto_1fr]">
        <SearchableSelect id="first" label="Locality A" options={options.map((o) => ({ ...o, disabled: o.value === second }))} value={first} onChange={(v) => setSide('first', v)} placeholder="Choose the first neighbourhood" accent={SERIES.a} />
        <button onClick={swap} disabled={!first && !second} className="btn-secondary mx-auto h-11 w-11 p-0 md:mb-1.5" aria-label="Swap Locality A and B" title="Swap">
          <ArrowLeftRight className="h-4 w-4" />
        </button>
        <SearchableSelect id="second" label="Locality B" options={options.map((o) => ({ ...o, disabled: o.value === first }))} value={second} onChange={(v) => setSide('second', v)} placeholder="Choose the second neighbourhood" accent={SERIES.b} />
      </div>

      {!first || !second ? (
        <div className="mt-8">
          <EmptyState icon={GitCompareArrows} title="Pick two neighbourhoods" message="Choose Locality A and Locality B above to see them side by side, metric by metric." />
        </div>
      ) : cmpLoading && !result ? (
        <div className="flex justify-center py-20"><Spinner className="h-7 w-7 text-forest" /></div>
      ) : cmpError ? (
        <div className="mt-8"><ErrorState message={cmpError.message} /></div>
      ) : result ? (
        <div className={`mt-8 space-y-8 transition-opacity ${cmpLoading ? 'opacity-60' : ''}`}>
          <div className="grid gap-5 md:grid-cols-2">
            <SideCard l={a} color={SERIES.a} label="Locality A" />
            <SideCard l={b} color={SERIES.b} label="Locality B" />
          </div>

          {/* Conclusion generated from the actual winners */}
          <section className="card grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_260px]" aria-label="Comparison summary">
            <div>
              <p className="eyebrow flex items-center gap-2"><Scale className="h-4 w-4" /> What the comparison shows</p>
              <p className="mt-3 font-display text-2xl leading-snug text-ink sm:text-[28px]">{conclusion.text}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                The better choice depends on your priorities — a family may weigh safety and schools most, while a budget buyer may focus on price per sq. ft.
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-px self-start overflow-hidden rounded-card border border-line bg-line text-center lg:grid-cols-1">
              {[[a.name, conclusion.counts.first, SERIES.a], [b.name, conclusion.counts.second, SERIES.b], ['Level', conclusion.counts.tie, '#A9BDAE']].map(([n, c, col]) => (
                <div key={n} className="bg-white px-3 py-3 lg:flex lg:items-center lg:justify-between lg:text-left">
                  <dt className="flex items-center justify-center gap-1.5 truncate text-xs text-muted lg:justify-start"><span className="h-2 w-2 shrink-0 rounded-full" style={{ background: col }} />{n}</dt>
                  <dd className="num text-xl font-semibold text-ink">{c}<span className="text-xs font-normal text-muted">/{conclusion.counts.total}</span></dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card p-4 sm:p-6" aria-label="Side-by-side metrics">
            <SectionHeader title="Side by side" subtitle="Green highlights mark the better value for each metric." action={<SampleDataNote />} />
            <div className="hidden grid-cols-[minmax(190px,1fr)_2fr_2fr] gap-3 border-b border-line px-1 pb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted md:grid">
              <span>Metric</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: SERIES.a }} />{a.name}</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: SERIES.b }} />{b.name}</span>
            </div>
            <div className="divide-y divide-line">
              {ROWS.map((row) => {
                const { label, icon: Icon, hint, render } = row;
                const w = winnerOf(row, result);
                return (
                  <div key={label} className="grid grid-cols-2 gap-2 py-3 md:grid-cols-[minmax(190px,1fr)_2fr_2fr] md:items-center md:gap-3">
                    <div className="col-span-2 flex items-center gap-3 md:col-span-1">
                      <Icon className="h-4 w-4 shrink-0 text-muted" />
                      <div>
                        <p className="text-sm font-semibold text-ink">{label}</p>
                        <p className="text-xs text-muted">{hint}</p>
                      </div>
                    </div>
                    <ValueCell winner={w} side="first" color={SERIES.a}>{render(a)}</ValueCell>
                    <ValueCell winner={w} side="second" color={SERIES.b}>{render(b)}</ValueCell>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="card p-5 sm:p-6">
              <SectionHeader title="Component scores" subtitle="Six components and the overall score, 0–100" />
              <CompareBarChart a={a} b={b} />
            </section>
            <section className="card p-5 sm:p-6">
              <SectionHeader title="Neighbourhood profile" subtitle="The shape shows where each area is strongest" />
              <CompareRadarChart a={a} b={b} />
            </section>
          </div>
          <p className="text-center text-xs text-muted">{SCORE_DISCLAIMER}</p>
        </div>
      ) : null}
    </PageContainer>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight, Crown, GitCompareArrows, Wind, Droplets, ShieldCheck, IndianRupee, Home, TrainFront, Bus,
  Hospital, School, Trees, Leaf, Trophy, Scale,
} from 'lucide-react';
import SearchableSelect from '../components/common/SearchableSelect';
import { CompareBarChart, CompareRadarChart, SERIES } from '../components/charts/Charts';
import { EmptyState, ErrorState, InfoTip, PageLoader, SampleDataNote, ScoreRing, SectionHeader, Spinner } from '../components/common/ui';
import { AqiBadge, FavoriteButton, RiskBadge } from '../components/locality/Indicators';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { formatINR } from '../utils/format';
import { SCORE_DISCLAIMER, scoreTone } from '../utils/scoring';

const yesNo = (v) => (v ? 'Available' : 'Not available');

/** Rows of the side-by-side table. `winKey` maps to the backend's `winners` object. */
const ROWS = [
  { label: 'Air quality (AQI)', icon: Wind, winKey: 'aqi', hint: 'Lower is better', render: (l) => <AqiBadge aqi={l.airQuality.aqi} /> },
  { label: 'Waterlogging risk', icon: Droplets, winKey: 'waterlogging', hint: 'Lower is better', render: (l) => <span className="flex flex-wrap items-center gap-2"><RiskBadge risk={l.waterlogging.risk} /><span className="text-xs text-slate-400">{l.waterlogging.historicalReports} reports</span></span> },
  { label: 'Safety score', icon: ShieldCheck, winKey: 'safety', hint: 'Higher is better', render: (l) => `${l.safety.score}/100` },
  { label: 'Price per sq. ft.', icon: IndianRupee, winKey: 'pricePerSqFt', hint: 'Lower is more affordable', render: (l) => formatINR(l.property.pricePerSqFt) },
  { label: 'Average monthly rent', icon: Home, winKey: 'averageMonthlyRent', hint: 'Lower is more affordable', render: (l) => formatINR(l.property.averageMonthlyRent) },
  { label: 'Connectivity score', icon: TrainFront, winKey: 'connectivity', hint: 'Higher is better', render: (l) => `${l.connectivity.score}/100` },
  { label: 'Metro / Bus', icon: Bus, render: (l) => `Metro: ${yesNo(l.connectivity.metroAvailable)} · Bus: ${yesNo(l.connectivity.busAvailable)}` },
  { label: 'Nearby hospitals', icon: Hospital, winKey: 'nearbyHospitals', hint: 'More is better', render: (l) => l.connectivity.nearbyHospitals },
  { label: 'Nearby schools', icon: School, winKey: 'nearbySchools', hint: 'More is better', render: (l) => l.connectivity.nearbySchools },
  { label: 'Nearby parks', icon: Trees, winKey: 'nearbyParks', hint: 'More is better', render: (l) => l.greenSpaces.nearbyParks },
  { label: 'Green cover', icon: Leaf, winKey: 'greenCoverPercent', hint: 'More is better', render: (l) => `${l.greenSpaces.greenCoverPercent}%` },
  { label: 'Overall LandScope score', icon: Trophy, winKey: 'overall', hint: 'Weighted composite', render: (l) => <b>{l.scores.overall}/100</b> },
];

function Cell({ winner, side, color, children }) {
  const won = winner === side;
  return (
    <div
      className={`relative flex min-h-[52px] min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 ${won ? 'bg-emerald-50 ring-1 ring-inset ring-emerald-200' : 'bg-slate-50'}`}
      style={{ borderLeft: `3px solid ${color}` }}
    >
      <span className="min-w-0 flex-1 break-words">{children}</span>
      {won && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white"><Crown className="h-3 w-3" /> Better</span>}
      {winner === 'tie' && <span className="shrink-0 text-[10px] font-semibold uppercase text-slate-400">Tie</span>}
    </div>
  );
}

function Header({ l, color, label }) {
  return (
    <div className="card overflow-hidden">
      <div className="h-1.5" style={{ background: color }} />
      <div className="flex items-center gap-4 p-4 sm:p-5">
        <ScoreRing score={l.scores.overall} tone={scoreTone(l.scores.overall)} size={60} />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color }}>{label}</p>
          <Link to={`/localities/${l.slug}`} className="block truncate text-lg font-bold text-navy-900 hover:text-teal-700">{l.name}</Link>
          <p className="text-sm text-slate-500">{l.city}</p>
        </div>
        <FavoriteButton locality={l} />
      </div>
    </div>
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

  const options = useMemo(
    () => (all || []).map((l) => ({ value: l.slug, label: l.name, sublabel: `score ${l.scores.overall}` })),
    [all]
  );

  const tally = useMemo(() => {
    if (!result) return null;
    const keys = ROWS.filter((r) => r.winKey && r.winKey !== 'overall').map((r) => r.winKey);
    const count = (side) => keys.filter((k) => result.winners[k] === side).length;
    return { a: count('first'), b: count('second'), total: keys.length };
  }, [result]);

  if (listLoading) return <PageLoader label="Loading localities…" />;
  if (listError) return <ErrorState message={listError.message} onRetry={reload} />;

  const a = result?.first;
  const b = result?.second;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-teal-700">Compare</p>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold sm:text-3xl">Compare two localities <InfoTip text={SCORE_DISCLAIMER} /></h1>
        <p className="mt-1 text-slate-500">Pick any two areas to see how they stack up on every parameter.</p>
      </div>

      <div className="card grid items-end gap-4 p-4 sm:p-5 md:grid-cols-[1fr_auto_1fr]">
        <SearchableSelect
          id="first"
          label="Locality A"
          options={options.map((o) => ({ ...o, disabled: o.value === second }))}
          value={first}
          onChange={(v) => setSide('first', v)}
          placeholder="Choose first locality"
          accent={SERIES.a}
        />
        <button onClick={swap} disabled={!first && !second} className="btn-outline mx-auto h-[42px] w-[42px] p-0" aria-label="Swap localities" title="Swap">
          <ArrowLeftRight className="h-4 w-4" />
        </button>
        <SearchableSelect
          id="second"
          label="Locality B"
          options={options.map((o) => ({ ...o, disabled: o.value === first }))}
          value={second}
          onChange={(v) => setSide('second', v)}
          placeholder="Choose second locality"
          accent={SERIES.b}
        />
      </div>

      {!first || !second ? (
        <EmptyState
          icon={GitCompareArrows}
          title="Select two localities"
          message="Choose Locality A and Locality B above to see a side-by-side comparison with charts."
        />
      ) : cmpLoading && !result ? (
        <div className="flex justify-center py-16"><Spinner className="h-7 w-7 text-teal-600" /></div>
      ) : cmpError ? (
        <ErrorState message={cmpError.message} />
      ) : result ? (
        <div className={`space-y-6 transition-opacity ${cmpLoading ? 'opacity-60' : ''}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Header l={a} color={SERIES.a} label="Locality A" />
            <Header l={b} color={SERIES.b} label="Locality B" />
          </div>

          {/* Priority-aware summary: no universal winner */}
          <div className="card flex flex-col gap-4 border-l-4 border-l-teal-500 p-5 md:flex-row md:items-center">
            <Scale className="h-8 w-8 shrink-0 text-teal-600" />
            <div className="flex-1 text-sm text-slate-600">
              <p className="font-semibold text-navy-900">
                {a.name} leads on {tally.a} of {tally.total} metrics, {b.name} on {tally.b}
                {tally.total - tally.a - tally.b > 0 ? `, ${tally.total - tally.a - tally.b} tied` : ''}.
              </p>
              <p className="mt-1">
                The better choice depends on your priorities — e.g. a family may weigh safety and schools most, while a budget buyer may prioritise price per sq. ft.
                The overall score uses fixed weights and is only one way to look at it.
              </p>
            </div>
          </div>

          <SampleDataNote />

          <section className="card p-4 sm:p-5">
            <SectionHeader title="Side-by-side metrics" subtitle="Green highlight marks the better value for each metric" />
            <div className="hidden grid-cols-[minmax(180px,1fr)_2fr_2fr] gap-3 px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400 md:grid">
              <span>Metric</span>
              <span style={{ color: SERIES.a }}>{a.name}</span>
              <span style={{ color: SERIES.b }}>{b.name}</span>
            </div>
            <div className="space-y-3 md:space-y-2">
              {ROWS.map(({ label, icon: Icon, winKey, hint, render }) => {
                const w = winKey ? result.winners[winKey] : null;
                return (
                  <div key={label} className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(180px,1fr)_2fr_2fr] md:items-center md:gap-3">
                    <div className="col-span-2 flex items-center gap-2 md:col-span-1">
                      <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">{label}</p>
                        {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
                      </div>
                    </div>
                    <Cell winner={w} side="first" color={SERIES.a}>{render(a)}</Cell>
                    <Cell winner={w} side="second" color={SERIES.b}>{render(b)}</Cell>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="card p-5">
              <SectionHeader title="Score comparison" subtitle="Normalised 0–100 component scores" />
              <CompareBarChart a={a} b={b} />
            </section>
            <section className="card p-5">
              <SectionHeader title="Locality profile" subtitle="Shape shows each area's strengths" />
              <CompareRadarChart a={a} b={b} />
            </section>
          </div>
          <p className="text-center text-xs text-slate-400">{SCORE_DISCLAIMER}</p>
        </div>
      ) : null}
    </div>
  );
}

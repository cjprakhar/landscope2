import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wind, Droplets, ShieldCheck, IndianRupee, TrainFront, Trees, Compass, Scale, HeartHandshake } from 'lucide-react';
import LocalitySearch from '../components/common/LocalitySearch';
import LocalityCard, { LocalityCardSkeleton } from '../components/locality/LocalityCard';
import LocalityImage from '../components/locality/LocalityImage';
import { SampleDataNote, SectionHeading } from '../components/common/ui';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/format';
import { SCORE_PARTS } from '../utils/scoring';
import { SERIES } from '../utils/chartColors';

const PARAMS = [
  { icon: Wind, title: 'Air quality', text: 'AQI value and its Indian AQI category, from Good to Severe.' },
  { icon: Droplets, title: 'Waterlogging', text: 'Low, moderate or high monsoon flood risk, with report counts.' },
  { icon: ShieldCheck, title: 'Safety', text: 'A 0–100 safety indicator, clearly labelled as illustrative.' },
  { icon: IndianRupee, title: 'Property prices', text: 'Average ₹ per sq. ft. and a typical monthly rent.' },
  { icon: TrainFront, title: 'Connectivity', text: 'Metro and bus access, plus nearby hospitals and schools.' },
  { icon: Trees, title: 'Green spaces', text: 'Parks within reach and the estimated green cover.' },
];

const STEPS = [
  { icon: Compass, title: 'Discover localities', text: 'Browse Bengaluru neighbourhoods with photos, scores and the six indicators that shape daily life.' },
  { icon: Scale, title: 'Compare what matters', text: 'Put two areas side by side and see which one leads on air, flooding, safety, price, transit and greenery.' },
  { icon: HeartHandshake, title: 'Choose on your terms', text: 'Weigh the trade-offs against your own priorities and save the places worth a visit.' },
];

function summarize(list) {
  if (!list?.length) return null;
  const by = (fn) => list.reduce((best, l) => (fn(l, best) ? l : best));
  const best = by((l, b) => l.scores.overall > b.scores.overall);
  const cheapest = by((l, b) => l.property.pricePerSqFt < b.property.pricePerSqFt);
  return {
    total: list.length,
    avgSafety: Math.round(list.reduce((s, l) => s + l.safety.score, 0) / list.length),
    best,
    cheapest,
    // Showcase: best overall vs the most affordable (or runner-up if they coincide).
    pair: [best, cheapest._id === best._id ? [...list].sort((a, b) => b.scores.overall - a.scores.overall)[1] : cheapest],
  };
}

function Stat({ label, value, sub, to }) {
  const inner = (
    <>
      <p className="text-xs uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 break-words font-display text-[24px] leading-tight text-ink sm:text-[34px]">{value}</p>
      <p className="num mt-1 truncate text-sm text-muted">{sub}</p>
    </>
  );
  return to ? <Link to={to} className="block bg-white px-5 py-6 transition hover:bg-forest-50 sm:px-6">{inner}</Link> : <div className="bg-white px-5 py-6 sm:px-6">{inner}</div>;
}

function ComparisonShowcase({ pair }) {
  const [a, b] = pair;
  return (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-2">
        {[a, b].map((l, i) => (
          <div key={l._id} className="relative">
            <LocalityImage locality={l} className="aspect-[16/9]" sizes="(min-width: 1024px) 360px, 50vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85">Locality {i ? 'B' : 'A'}</p>
              <p className="truncate font-display text-xl text-white sm:text-2xl">{l.name}</p>
            </div>
            <span className="num absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-sm font-semibold text-ink">{l.scores.overall}</span>
          </div>
        ))}
      </div>
      <div className="space-y-3.5 p-5 sm:p-6">
        {SCORE_PARTS.map((p) => (
          <div key={p.key} className="grid grid-cols-[92px_1fr] items-center gap-3 sm:grid-cols-[120px_1fr]">
            <span className="text-sm text-muted">{p.label}</span>
            <div className="space-y-1">
              {[[a, SERIES.a], [b, SERIES.b]].map(([l, c]) => (
                <div key={l._id} className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-line"><div className="h-full rounded-full" style={{ width: `${l.scores[p.key]}%`, background: c }} /></div>
                  <span className="num w-7 text-right text-xs font-semibold text-ink">{l.scores[p.key]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: SERIES.a }} />{a.name}</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: SERIES.b }} />{b.name}</span>
          <span className="ml-auto">Component scores out of 100 · sample data</span>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const { data, loading, error } = useAsync(() => localityService.list({ sort: 'overall' }), []);
  const s = useMemo(() => summarize(data), [data]);
  const heroLocality = { slug: 'koramangala', name: 'Koramangala', city: 'Bengaluru' };

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="page grid items-center gap-10 pb-16 pt-10 lg:grid-cols-12 lg:gap-12 lg:pb-24 lg:pt-16">
        <div className="lg:col-span-5">
          <p className="eyebrow">Discover the neighbourhood behind the address</p>
          <h1 className="display mt-5 text-[44px] sm:text-6xl lg:text-[68px]">Find a place that feels right.</h1>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-muted">
            Explore Bengaluru through the things that matter: cleaner air, safer streets, better connectivity, green spaces and the cost of living.
          </p>
          <div className="mt-8 max-w-lg">
            <LocalitySearch variant="hero" />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/dashboard" className="btn-primary px-5">Explore neighbourhoods <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/compare" className="btn-secondary px-5">Compare localities</Link>
          </div>
        </div>
        <div className="relative lg:col-span-7">
          <LocalityImage locality={heroLocality} priority sizes="(min-width: 1024px) 720px, 100vw" className="aspect-[4/3] rounded-[20px] sm:aspect-[16/11]" />
          <p className="absolute bottom-3 left-3 lg:left-auto lg:right-3 rounded-md bg-black/45 px-2 py-1 text-[10px] text-white/90 backdrop-blur-sm">
            Inner Ring Road, Koramangala · Photo: Veera.sj, CC0
          </p>
          {s && (
            <Link to={`/localities/${s.best.slug}`} className="absolute -bottom-6 right-4 hidden w-64 rounded-card border border-line bg-white p-4 shadow-pop transition hover:-translate-y-0.5 sm:block lg:-left-10 lg:right-auto">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Highest overall score</p>
              <div className="mt-1 flex items-end justify-between">
                <p className="font-display text-2xl text-ink">{s.best.name}</p>
                <p className="num text-2xl font-semibold text-forest">{s.best.scores.overall}</p>
              </div>
              <p className="mt-1 text-xs text-muted">in the current sample dataset</p>
            </Link>
          )}
        </div>
      </section>

      {/* Quick insights (live from the API) */}
      <section className="page" aria-label="Quick insights">
        {error ? (
          <p className="card px-6 py-5 text-sm text-muted">Live figures will appear here once the LandScope API is reachable.</p>
        ) : (
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line lg:grid-cols-4">
            {loading || !s ? (
              Array.from({ length: 4 }, (_, i) => <div key={i} className="bg-white px-6 py-6"><div className="skeleton h-3 w-24" /><div className="skeleton mt-3 h-8 w-32" /></div>)
            ) : (
              <>
                <Stat label="Neighbourhoods" value={s.total} sub="in Bengaluru, Karnataka" />
                <Stat label="Average safety" value={`${s.avgSafety}/100`} sub="across all localities" />
                <Stat label="Most affordable" value={s.cheapest.name} sub={`${formatINR(s.cheapest.property.pricePerSqFt)} / sq. ft.`} to={`/localities/${s.cheapest.slug}`} />
                <Stat label="Best overall" value={s.best.name} sub={`Score ${s.best.scores.overall} / 100`} to={`/localities/${s.best.slug}`} />
              </>
            )}
          </div>
        )}
        <SampleDataNote className="mt-3" />
      </section>

      {/* Featured localities */}
      <section className="page pt-24">
        <SectionHeading
          eyebrow="Featured"
          title="Neighbourhoods worth a closer look"
          subtitle="The highest-scoring localities in the current dataset. Every card opens a full profile."
          action={<Link to="/dashboard" className="btn-secondary">View all neighbourhoods <ArrowRight className="h-4 w-4" /></Link>}
        />
        {error ? null : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? Array.from({ length: 3 }, (_, i) => <LocalityCardSkeleton key={i} />) : data.slice(0, 3).map((l) => <LocalityCard key={l._id} locality={l} compact />)}
          </div>
        )}
      </section>

      {/* Six parameters */}
      <section className="page pt-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="What we measure" title="Six things that shape everyday life" subtitle="Every neighbourhood is described by the same six indicators, combined into one transparent, weighted score." />
          </div>
          <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:col-span-8">
            {PARAMS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-50 text-forest"><Icon className="h-[18px] w-[18px]" /></span>
                  <span className="num text-xs text-muted">0{i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-24 bg-forest-deep py-20 text-white">
        <div className="page">
          <p className="eyebrow text-gold">How LandScope works</p>
          <h2 className="display mt-3 max-w-xl text-4xl !text-white sm:text-5xl">From a long list to a confident shortlist.</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="border-t border-white/15 pt-6">
                <div className="flex items-center gap-3">
                  <span className="num text-sm text-gold">0{i + 1}</span>
                  <Icon className="h-5 w-5 text-sage" />
                </div>
                <h3 className="mt-4 font-display text-2xl !text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Comparison showcase (real data) */}
      <section className="page pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Compare" title="Two neighbourhoods. One clearer decision." subtitle="See exactly where each area leads — and where it doesn't. This preview uses the live scores of the best-scoring and the most affordable locality." />
            {s && (
              <Link to={`/compare?first=${s.pair[0].slug}&second=${s.pair[1].slug}`} className="btn-primary">
                Compare neighbourhoods <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
          <div className="lg:col-span-7">
            {s ? <ComparisonShowcase pair={s.pair} /> : !error && <div className="skeleton h-[420px] w-full rounded-card" />}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="page pt-24">
        <div className="relative overflow-hidden rounded-[20px]">
          <LocalityImage locality={{ slug: 'sarjapur-road', name: 'Sarjapur Road', city: 'Bengaluru' }} className="absolute inset-0" sizes="100vw" />
          <div className="absolute inset-0 bg-forest-deep/75" />
          <div className="relative px-6 py-16 text-center sm:px-12 sm:py-20">
            <h2 className="display mx-auto max-w-2xl text-4xl !text-white sm:text-5xl">Start with the neighbourhood. The address can follow.</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/80">Create a free account to explore every locality, compare any two and keep a shortlist.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to={isAuthenticated ? '/favorites' : '/register'} className="btn-gold px-6">{isAuthenticated ? 'Open your saved neighbourhoods' : 'Create a free account'}</Link>
              <Link to="/dashboard" className="btn border border-white/30 px-6 text-white hover:bg-white/10">Explore neighbourhoods</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

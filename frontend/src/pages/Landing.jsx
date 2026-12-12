import { Link } from 'react-router-dom';
import {
  ArrowRight, GitCompareArrows, Wind, Droplets, ShieldCheck, IndianRupee, TrainFront, Trees, Search, BarChart3,
  Heart, MapPin, CheckCircle2, Scale,
} from 'lucide-react';
import { Logo, ScoreRing } from '../components/common/ui';
import { AqiBadge, RiskBadge } from '../components/locality/Indicators';
import { useAuth } from '../context/AuthContext';
import { localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { formatINR } from '../utils/format';
import { scoreTone, SAMPLE_DATA_NOTE } from '../utils/scoring';

const PARAMS = [
  { icon: Wind, title: 'Air quality', text: 'AQI value and Indian AQI category for each area.', cls: 'bg-sky-50 text-sky-600' },
  { icon: Droplets, title: 'Waterlogging', text: 'Low, moderate or high risk with historical report counts.', cls: 'bg-blue-50 text-blue-600' },
  { icon: ShieldCheck, title: 'Safety', text: 'A 0–100 safety indicator with a clear category.', cls: 'bg-emerald-50 text-emerald-600' },
  { icon: IndianRupee, title: 'Property prices', text: 'Average ₹ per sq. ft. and typical monthly rent.', cls: 'bg-amber-50 text-amber-600' },
  { icon: TrainFront, title: 'Connectivity', text: 'Metro & bus access, nearby hospitals and schools.', cls: 'bg-violet-50 text-violet-600' },
  { icon: Trees, title: 'Green spaces', text: 'Nearby parks and estimated green cover percentage.', cls: 'bg-green-50 text-green-600' },
];

const STEPS = [
  { icon: Search, title: 'Search', text: 'Find Bengaluru localities by name, filter by safety, price, flood risk or connectivity.' },
  { icon: BarChart3, title: 'Explore', text: 'See all six parameters, a transparent overall score, charts and a map for each area.' },
  { icon: GitCompareArrows, title: 'Compare', text: 'Put two localities side by side and see which one wins on each metric.' },
  { icon: Heart, title: 'Shortlist', text: 'Save favourites to your account and come back to them any time.' },
];

function FeaturedLocalities() {
  const { data, loading, error } = useAsync(() => localityService.list({ sort: 'overall' }), []);
  if (error) {
    return <p className="rounded-xl bg-white/5 p-6 text-center text-sm text-navy-200">Featured localities will appear here once the API is reachable.</p>;
  }
  const items = (data || []).slice(0, 3);
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {loading
        ? Array.from({ length: 3 }, (_, i) => <div key={i} className="h-52 animate-pulse rounded-2xl bg-white/10" />)
        : items.map((l) => (
            <Link key={l._id} to={`/localities/${l.slug}`} className="group rounded-2xl bg-white p-5 shadow-lift transition hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <ScoreRing score={l.scores.overall} tone={scoreTone(l.scores.overall)} size={56} />
                <div>
                  <h3 className="text-lg font-bold">{l.name}</h3>
                  <p className="flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-3.5 w-3.5" /> {l.city}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <AqiBadge aqi={l.airQuality.aqi} />
                <RiskBadge risk={l.waterlogging.risk} prefix="Flood " />
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                <span className="text-slate-500">Safety <b className="text-navy-900">{l.safety.score}</b></span>
                <span className="text-slate-500"><b className="text-navy-900">{formatINR(l.property.pricePerSqFt)}</b>/sq. ft.</span>
              </div>
            </Link>
          ))}
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/"><Logo /></Link>
          <nav className="flex items-center gap-2">
            <a href="#how" className="btn-ghost hidden md:inline-flex">How it works</a>
            <a href="#parameters" className="btn-ghost hidden md:inline-flex">Parameters</a>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Log in</Link>
                <Link to="/register" className="btn-primary">Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.10),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(45,95,168,0.08),transparent_50%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
          <div>
            <span className="badge bg-teal-50 text-teal-700 ring-teal-600/20">Smart Locality Comparison · Bengaluru</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
              Find the Right Place to <span className="text-teal-600">Call Home.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Compare neighbourhoods based on air quality, safety, property prices, connectivity and green spaces before making your next move.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/localities" className="btn-primary px-6 py-3 text-base">
                Explore Localities <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/compare" className="btn-outline px-6 py-3 text-base">
                <GitCompareArrows className="h-5 w-5" /> Compare Areas
              </Link>
            </div>
            <p className="mt-6 text-xs text-slate-400">{SAMPLE_DATA_NOTE}</p>
          </div>

          {/* Hero visual: a static mock comparison card */}
          <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-navy-900 to-navy-700 opacity-95" />
            <div className="rounded-2xl bg-white p-6 shadow-lift">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Side-by-side comparison</p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                {[
                  { n: 'Locality A', s: 78, c: '#2d5fa8' },
                  { n: 'Locality B', s: 71, c: '#0d9488' },
                ].map((x) => (
                  <div key={x.n} className="rounded-xl bg-slate-50 p-4" style={{ borderTop: `4px solid ${x.c}` }}>
                    <p className="text-sm font-semibold text-navy-900">{x.n}</p>
                    <p className="mt-1 text-3xl font-extrabold text-navy-900">{x.s}</p>
                    <p className="text-xs text-slate-400">overall score</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 space-y-3">
                {[['Air quality', 82, 74], ['Safety', 86, 70], ['Affordability', 40, 88], ['Green spaces', 74, 52]].map(([k, a, b]) => (
                  <div key={k}>
                    <div className="mb-1 flex justify-between text-xs text-slate-500"><span>{k}</span><span>{a} · {b}</span></div>
                    <div className="space-y-1">
                      <div className="h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#2d5fa8]" style={{ width: `${a}%` }} /></div>
                      <div className="h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#0d9488]" style={{ width: `${b}%` }} /></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-16 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold sm:text-4xl">How LandScope works</h2>
            <p className="mt-3 text-slate-600">From a long list of neighbourhoods to a confident shortlist in four steps.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="card p-6">
                <div className="flex items-center justify-between">
                  <span className="rounded-xl bg-navy-900 p-2.5 text-white"><Icon className="h-5 w-5" /></span>
                  <span className="text-3xl font-extrabold text-slate-200">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Parameters */}
      <section id="parameters" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold sm:text-4xl">Six parameters, one clear picture</h2>
            <p className="mt-3 text-slate-600">Every locality is described by the same six dimensions, combined into a transparent weighted score.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PARAMS.map(({ icon: Icon, title, text, cls }) => (
              <div key={title} className="card flex gap-4 p-6 transition hover:shadow-lift">
                <span className={`h-fit rounded-xl p-3 ${cls}`}><Icon className="h-6 w-6" /></span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="bg-navy-900 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Featured Bengaluru localities</h2>
              <p className="mt-2 text-navy-200">Top overall scores in the current dataset (illustrative sample data).</p>
            </div>
            <Link to="/dashboard" className="btn bg-white text-navy-900 hover:bg-slate-100">See all localities <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <FeaturedLocalities />
        </div>
      </section>

      {/* Why compare */}
      <section className="py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Why compare localities?</h2>
            <p className="mt-4 text-slate-600">
              A flat in one neighbourhood can look identical to one three kilometres away — until the first monsoon,
              the daily commute or the morning air. Comparing areas side by side surfaces the trade-offs that listings don&apos;t.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ['Avoid surprises', 'Spot waterlogging-prone areas before you sign.'],
              ['Balance budget & lifestyle', 'See what each extra ₹ per sq. ft. actually buys.'],
              ['Plan the commute', 'Check metro, bus, schools and hospitals nearby.'],
              ['Breathe easier', 'Weigh air quality and green cover in the decision.'],
            ].map(([t, d]) => (
              <li key={t} className="card p-5">
                <CheckCircle2 className="h-5 w-5 text-teal-600" />
                <p className="mt-3 font-semibold text-navy-900">{t}</p>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-br from-navy-900 to-navy-700 px-6 py-14 text-center sm:px-12">
          <Scale className="mx-auto h-10 w-10 text-teal-400" />
          <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">Ready to compare your options?</h2>
          <p className="mx-auto mt-3 max-w-xl text-navy-200">Create a free account to explore every locality, compare any two and save your shortlist.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-accent px-6 py-3 text-base">
              {isAuthenticated ? 'Go to dashboard' : 'Create free account'} <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/compare" className="btn border border-white/20 px-6 py-3 text-base text-white hover:bg-white/10">Compare Areas</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-sm text-slate-500">Smart Locality Comparison Platform. A college MERN project.</p>
          </div>
          <div className="flex gap-12 text-sm">
            <div className="space-y-2">
              <p className="font-semibold text-navy-900">Product</p>
              <Link to="/localities" className="block text-slate-500 hover:text-navy-900">Explore</Link>
              <Link to="/compare" className="block text-slate-500 hover:text-navy-900">Compare</Link>
              <Link to="/favorites" className="block text-slate-500 hover:text-navy-900">Favourites</Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-navy-900">Account</p>
              <Link to="/login" className="block text-slate-500 hover:text-navy-900">Log in</Link>
              <Link to="/register" className="block text-slate-500 hover:text-navy-900">Sign up</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-200 px-4 py-5 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} LandScope. {SAMPLE_DATA_NOTE} Map data © OpenStreetMap contributors.
        </div>
      </footer>
    </div>
  );
}

import { Wind, Droplets, ShieldCheck, IndianRupee, TrainFront, Trees, Bus, Hospital, School, CheckCircle2, XCircle } from 'lucide-react';
import { Badge, ProgressBar } from '../common/ui';
import { formatINR } from '../../utils/format';
import { aqiCategory, aqiTone, greenCategory, RISK_TONES, safetyCategory, scoreTone } from '../../utils/scoring';

function ParamCard({ icon: Icon, title, accent, children, footnote }) {
  return (
    <section className="card flex flex-col p-5">
      <header className="mb-4 flex items-center gap-3">
        <span className={`rounded-xl p-2.5 ${accent}`}><Icon className="h-5 w-5" /></span>
        <h3 className="font-semibold">{title}</h3>
      </header>
      <div className="flex-1">{children}</div>
      {footnote && <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">{footnote}</p>}
    </section>
  );
}

const Yes = ({ ok, label, icon: Icon }) => (
  <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
    <Icon className="h-4 w-4" />
    <span className="flex-1 font-medium">{label}</span>
    {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
  </div>
);

export default function ParameterCards({ locality: l }) {
  const aqiPct = Math.min(100, (l.airQuality.aqi / 500) * 100);
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <ParamCard icon={Wind} title="Air quality" accent="bg-sky-50 text-sky-600" footnote="Indian AQI scale. Sample value, not a live reading.">
        <div className="flex items-end justify-between">
          <p className="text-4xl font-extrabold text-navy-900">{l.airQuality.aqi}<span className="ml-1 text-sm font-medium text-slate-400">AQI</span></p>
          <Badge tone={aqiTone(l.airQuality.aqi)}>{aqiCategory(l.airQuality.aqi)}</Badge>
        </div>
        <div className="relative mt-5">
          <div className="flex h-2.5 overflow-hidden rounded-full">
            {['bg-emerald-500', 'bg-lime-500', 'bg-amber-400', 'bg-orange-500', 'bg-red-500', 'bg-rose-800'].map((c, i) => (
              <span key={c} className={`${c} ${i === 2 || i >= 3 ? 'flex-[2]' : 'flex-1'} mr-0.5 last:mr-0`} />
            ))}
          </div>
          <span className="absolute -top-1 h-4.5 w-1.5 -translate-x-1/2 rounded-full border-2 border-white bg-navy-900 shadow" style={{ left: `${aqiPct}%`, height: 18 }} aria-hidden="true" />
          <div className="mt-1.5 flex justify-between text-[10px] text-slate-400"><span>0</span><span>100</span><span>200</span><span>300</span><span>400</span><span>500</span></div>
        </div>
      </ParamCard>

      <ParamCard icon={Droplets} title="Waterlogging" accent="bg-blue-50 text-blue-600" footnote="Waterlogging risk represents illustrative historical reporting data for demonstration.">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Risk level</p>
            <p className="text-3xl font-extrabold text-navy-900">{l.waterlogging.risk}</p>
          </div>
          <Badge tone={RISK_TONES[l.waterlogging.risk]}>{l.waterlogging.risk} risk</Badge>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-1.5" aria-hidden="true">
          {['LOW', 'MODERATE', 'HIGH'].map((r) => (
            <span key={r} className={`h-2 rounded-full ${r === l.waterlogging.risk ? { LOW: 'bg-emerald-500', MODERATE: 'bg-amber-500', HIGH: 'bg-red-500' }[r] : 'bg-slate-200'}`} />
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-600"><span className="font-semibold text-navy-900">{l.waterlogging.historicalReports}</span> historical reports (sample)</p>
      </ParamCard>

      <ParamCard icon={ShieldCheck} title="Safety" accent="bg-emerald-50 text-emerald-600" footnote="Illustrative demo indicator – not official police or crime statistics.">
        <div className="flex items-end justify-between">
          <p className="text-4xl font-extrabold text-navy-900">{l.safety.score}<span className="text-lg font-medium text-slate-400">/100</span></p>
          <Badge tone={scoreTone(l.safety.score)}>{safetyCategory(l.safety.score)}</Badge>
        </div>
        <div className="mt-5"><ProgressBar value={l.safety.score} tone={scoreTone(l.safety.score)} label="Safety score" /></div>
      </ParamCard>

      <ParamCard icon={IndianRupee} title="Property prices" accent="bg-amber-50 text-amber-600" footnote={`Affordability score ${l.scores.affordability}/100, relative to other localities in the dataset.`}>
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Average price</p>
            <p className="text-3xl font-extrabold text-navy-900">{formatINR(l.property.pricePerSqFt)}<span className="text-sm font-medium text-slate-400"> / sq. ft.</span></p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Average rent (2BHK est.)</p>
            <p className="text-xl font-bold text-navy-900">{formatINR(l.property.averageMonthlyRent)}<span className="text-sm font-medium text-slate-400"> / month</span></p>
          </div>
        </div>
      </ParamCard>

      <ParamCard icon={TrainFront} title="Connectivity" accent="bg-violet-50 text-violet-600">
        <div className="flex items-center justify-between">
          <p className="text-4xl font-extrabold text-navy-900">{l.connectivity.score}<span className="text-lg font-medium text-slate-400">/100</span></p>
        </div>
        <div className="mt-3"><ProgressBar value={l.connectivity.score} tone={scoreTone(l.connectivity.score)} label="Connectivity score" /></div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Yes ok={l.connectivity.metroAvailable} label="Metro" icon={TrainFront} />
          <Yes ok={l.connectivity.busAvailable} label="Bus" icon={Bus} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <p className="flex items-center gap-2 text-slate-600"><Hospital className="h-4 w-4 text-red-500" /><strong className="text-navy-900">{l.connectivity.nearbyHospitals}</strong> hospitals</p>
          <p className="flex items-center gap-2 text-slate-600"><School className="h-4 w-4 text-blue-500" /><strong className="text-navy-900">{l.connectivity.nearbySchools}</strong> schools</p>
        </div>
      </ParamCard>

      <ParamCard icon={Trees} title="Green spaces" accent="bg-green-50 text-green-600" footnote={`Green score ${l.scores.green}/100 · ${greenCategory(l.scores.green)}`}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Nearby parks</p>
            <p className="text-4xl font-extrabold text-navy-900">{l.greenSpaces.nearbyParks}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Green cover</p>
            <p className="text-4xl font-extrabold text-navy-900">{l.greenSpaces.greenCoverPercent}<span className="text-lg text-slate-400">%</span></p>
          </div>
        </div>
        <div className="mt-4"><ProgressBar value={l.greenSpaces.greenCoverPercent} tone="emerald" label="Green cover percentage" /></div>
      </ParamCard>
    </div>
  );
}

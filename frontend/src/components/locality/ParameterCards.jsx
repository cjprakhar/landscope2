import { Wind, Droplets, ShieldCheck, IndianRupee, TrainFront, Trees, Bus, Hospital, School, Check, Minus } from 'lucide-react';
import { Badge, ProgressBar } from '../common/ui';
import { formatINR } from '../../utils/format';
import { aqiCategory, aqiTone, greenCategory, RISK_LABEL, RISK_TONES, safetyCategory, scoreTone, TONE } from '../../utils/scoring';

/** Compact row of headline numbers under the details hero. */
export function QuickMetrics({ locality: l }) {
  const items = [
    { icon: Wind, label: 'AQI', value: l.airQuality.aqi, sub: aqiCategory(l.airQuality.aqi) },
    { icon: Droplets, label: 'Waterlogging', value: RISK_LABEL[l.waterlogging.risk], sub: `${l.waterlogging.historicalReports} reports` },
    { icon: ShieldCheck, label: 'Safety', value: `${l.safety.score}/100`, sub: safetyCategory(l.safety.score) },
    { icon: IndianRupee, label: 'Price', value: formatINR(l.property.pricePerSqFt), sub: 'per sq. ft.' },
    { icon: TrainFront, label: 'Connectivity', value: `${l.connectivity.score}/100`, sub: l.connectivity.metroAvailable ? 'Metro nearby' : 'No metro' },
    { icon: Trees, label: 'Parks', value: l.greenSpaces.nearbyParks, sub: `${l.greenSpaces.greenCoverPercent}% green cover` },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
      {items.map(({ icon: Icon, label, value, sub }) => (
        <div key={label} className="bg-white px-4 py-4">
          <dt className="flex items-center gap-1.5 text-xs text-muted"><Icon className="h-3.5 w-3.5" /> {label}</dt>
          <dd className="num mt-1 text-lg font-semibold text-ink">{value}</dd>
          <dd className="text-xs text-muted">{sub}</dd>
        </div>
      ))}
    </dl>
  );
}

function Section({ icon: Icon, index, title, children, note }) {
  return (
    <section className="card flex flex-col p-6">
      <header className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-50 text-forest"><Icon className="h-[18px] w-[18px]" /></span>
        <div>
          <p className="num text-[11px] font-medium uppercase tracking-[0.14em] text-muted">0{index}</p>
          <h3 className="-mt-0.5 font-display text-[22px] leading-tight">{title}</h3>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      {note && <p className="mt-5 border-t border-line pt-3 text-xs leading-relaxed text-muted">{note}</p>}
    </section>
  );
}

const Big = ({ children, unit }) => (
  <p className="num text-[40px] font-semibold leading-none tracking-tight text-ink">
    {children}
    {unit && <span className="ml-1 text-base font-medium text-muted">{unit}</span>}
  </p>
);

const Availability = ({ ok, label, icon: Icon }) => (
  <div className={`flex items-center gap-2 rounded-[10px] border px-3 py-2.5 text-sm ${ok ? 'border-success/25 bg-success-bg text-success' : 'border-line bg-canvas text-muted'}`}>
    <Icon className="h-4 w-4" />
    <span className="flex-1 font-medium">{label}</span>
    {ok ? <Check className="h-4 w-4" aria-label="available" /> : <Minus className="h-4 w-4" aria-label="not available" />}
  </div>
);

const AQI_BANDS = [
  { max: 50, tone: 'good', label: 'Good' },
  { max: 100, tone: 'ok', label: 'Satisfactory' },
  { max: 200, tone: 'fair', label: 'Moderate' },
  { max: 300, tone: 'poor', label: 'Poor' },
  { max: 400, tone: 'bad', label: 'Very poor' },
  { max: 500, tone: 'severe', label: 'Severe' },
];

export default function ParameterCards({ locality: l }) {
  const aqiPct = Math.min(100, (l.airQuality.aqi / 500) * 100);
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <Section icon={Wind} index={1} title="Air quality" note="Indian AQI scale. Sample value — not a live reading.">
        <div className="flex items-end justify-between gap-3">
          <Big unit="AQI">{l.airQuality.aqi}</Big>
          <Badge tone={aqiTone(l.airQuality.aqi)}>{aqiCategory(l.airQuality.aqi)}</Badge>
        </div>
        <div className="relative mt-6" aria-hidden="true">
          <div className="flex h-2 gap-0.5 overflow-hidden rounded-full">
            {AQI_BANDS.map((b, i) => <span key={b.label} className={`${TONE[b.tone].bar} ${i < 2 ? 'flex-1' : 'flex-[2]'} opacity-80`} />)}
          </div>
          <span className="absolute -top-1.5 h-5 w-1.5 -translate-x-1/2 rounded-full border-2 border-white bg-ink shadow" style={{ left: `${aqiPct}%` }} />
          <div className="num mt-2 flex justify-between text-[10px] text-muted"><span>0</span><span>100</span><span>200</span><span>300</span><span>400</span><span>500</span></div>
        </div>
      </Section>

      <Section icon={Droplets} index={2} title="Waterlogging" note="Waterlogging risk represents illustrative historical reporting data for demonstration.">
        <div className="flex items-end justify-between gap-3">
          <Big>{RISK_LABEL[l.waterlogging.risk]}</Big>
          <Badge tone={RISK_TONES[l.waterlogging.risk]}>{RISK_LABEL[l.waterlogging.risk]} risk</Badge>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-1" aria-hidden="true">
          {['LOW', 'MODERATE', 'HIGH'].map((r) => (
            <div key={r}>
              <span className={`block h-2 rounded-full ${r === l.waterlogging.risk ? TONE[RISK_TONES[r]].bar : 'bg-line'}`} />
              <span className={`mt-1.5 block text-[11px] ${r === l.waterlogging.risk ? 'font-semibold text-ink' : 'text-muted'}`}>{RISK_LABEL[r]}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted"><span className="num font-semibold text-ink">{l.waterlogging.historicalReports}</span> historical reports in the sample data</p>
      </Section>

      <Section icon={ShieldCheck} index={3} title="Safety" note="Illustrative demo indicator — not official police or crime statistics.">
        <div className="flex items-end justify-between gap-3">
          <Big unit="/ 100">{l.safety.score}</Big>
          <Badge tone={scoreTone(l.safety.score)}>{safetyCategory(l.safety.score)}</Badge>
        </div>
        <div className="mt-6"><ProgressBar value={l.safety.score} tone={scoreTone(l.safety.score)} label="Safety score" className="h-2" /></div>
      </Section>

      <Section icon={IndianRupee} index={4} title="Property prices" note={`Affordability score ${l.scores.affordability}/100, relative to the other localities in the dataset.`}>
        <p className="text-xs uppercase tracking-wide text-muted">Average price</p>
        <Big unit="/ sq. ft.">{formatINR(l.property.pricePerSqFt)}</Big>
        <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-sm text-muted">Average monthly rent</span>
          <span className="num text-lg font-semibold text-ink">{formatINR(l.property.averageMonthlyRent)}</span>
        </div>
      </Section>

      <Section icon={TrainFront} index={5} title="Connectivity">
        <div className="flex items-end justify-between gap-3">
          <Big unit="/ 100">{l.connectivity.score}</Big>
        </div>
        <div className="mt-4"><ProgressBar value={l.connectivity.score} tone={scoreTone(l.connectivity.score)} label="Connectivity score" className="h-2" /></div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Availability ok={l.connectivity.metroAvailable} label="Metro" icon={TrainFront} />
          <Availability ok={l.connectivity.busAvailable} label="Bus" icon={Bus} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-muted">
          <p className="flex items-center gap-2"><Hospital className="h-4 w-4" /><span className="num font-semibold text-ink">{l.connectivity.nearbyHospitals}</span> hospitals</p>
          <p className="flex items-center gap-2"><School className="h-4 w-4" /><span className="num font-semibold text-ink">{l.connectivity.nearbySchools}</span> schools</p>
        </div>
      </Section>

      <Section icon={Trees} index={6} title="Green spaces" note={`Green score ${l.scores.green}/100 · ${greenCategory(l.scores.green)}`}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Nearby parks</p>
            <Big>{l.greenSpaces.nearbyParks}</Big>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Green cover</p>
            <Big unit="%">{l.greenSpaces.greenCoverPercent}</Big>
          </div>
        </div>
        {/* 10×10 dot grid: filled dots = green cover % */}
        <div className="mt-5 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]" role="img" aria-label={`${l.greenSpaces.greenCoverPercent}% green cover`}>
          {Array.from({ length: 40 }, (_, i) => (
            <span key={i} className={`aspect-square rounded-[2px] ${i < Math.round(l.greenSpaces.greenCoverPercent * 0.4) ? 'bg-success' : 'bg-line'}`} />
          ))}
        </div>
      </Section>
    </div>
  );
}

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, LabelList,
} from 'recharts';
import { SCORE_PARTS } from '../../utils/scoring';
import { SERIES } from '../../utils/chartColors';
const MUTED = '#D5DDD6';
const AXIS = { fontSize: 12, fill: '#707A72', fontFamily: 'Inter, sans-serif' };
const GRID = '#EEF0EB';
const SHORT = { air: 'Air', waterlogging: 'Flooding', safety: 'Safety', affordability: 'Price', connectivity: 'Transit', green: 'Green' };

function TipBox({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null;
  const title = payload[0].payload.full || label || payload[0].payload.name;
  return (
    <div className="rounded-[10px] border border-line bg-white px-3 py-2 text-xs shadow-pop">
      <p className="mb-1 font-semibold text-ink">{title}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-muted">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload.fill }} />
          {p.name}: <span className="num font-semibold text-ink">{p.value}{suffix}</span>
        </p>
      ))}
    </div>
  );
}

/** Six-part score breakdown for one locality (single series, horizontal bars). */
export function ScoreBreakdownChart({ scores }) {
  const data = SCORE_PARTS.map((p) => ({ name: `${p.label}`, full: `${p.label} · weight ${p.weight}%`, value: scores[p.key] }));
  return (
    <ResponsiveContainer width="100%" height={270}>
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 36, top: 4, bottom: 4 }} barCategoryGap={9}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" width={104} tick={{ ...AXIS, fill: '#202923' }} axisLine={false} tickLine={false} />
        <Tooltip content={<TipBox suffix="/100" />} cursor={{ fill: '#F2F5F1' }} />
        <Bar dataKey="value" name="Score" fill={SERIES.a} radius={[0, 4, 4, 0]} maxBarSize={16} animationDuration={600}>
          <LabelList dataKey="value" position="right" style={{ fontSize: 12, fill: '#202923', fontWeight: 600, fontFamily: 'Inter, sans-serif' }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** One metric across all localities, optionally highlighting one. */
export function RankingChart({ localities, value, highlightId, suffix = '', height = 300, name = 'Score' }) {
  const data = localities
    .map((l) => ({ name: l.name, id: String(l._id), value: value(l) }))
    .sort((a, b) => b.value - a.value);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ left: -14, right: 6, top: 16, bottom: 0 }} barCategoryGap="24%">
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="name" tick={{ ...AXIS, fontSize: 11 }} interval={0} angle={-35} textAnchor="end" height={72} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip content={<TipBox suffix={suffix} />} cursor={{ fill: '#F2F5F1' }} />
        <Bar dataKey="value" name={name} radius={[4, 4, 0, 0]} maxBarSize={30} animationDuration={600}>
          {data.map((d) => (
            <Cell key={d.id} fill={!highlightId || d.id === String(highlightId) ? SERIES.a : MUTED} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Grouped bars: six score components + overall for two localities. */
export function CompareBarChart({ a, b }) {
  const data = SCORE_PARTS.map((p) => ({ name: SHORT[p.key], full: p.label, A: a.scores[p.key], B: b.scores[p.key] }));
  data.push({ name: 'Overall', full: 'Overall score', A: a.scores.overall, B: b.scores.overall });
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ left: -16, right: 4, top: 8, bottom: 0 }} barGap={2} barCategoryGap="22%">
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="name" tick={{ ...AXIS, fontSize: 11 }} interval={0} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip content={<TipBox suffix="/100" />} cursor={{ fill: '#F2F5F1' }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8, fontFamily: 'DM Sans, sans-serif' }} />
        <Bar dataKey="A" name={a.name} fill={SERIES.a} radius={[4, 4, 0, 0]} maxBarSize={20} animationDuration={600} />
        <Bar dataKey="B" name={b.name} fill={SERIES.b} radius={[4, 4, 0, 0]} maxBarSize={20} animationDuration={600} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Radar profile of two localities across the six components (short labels never clip on mobile). */
export function CompareRadarChart({ a, b }) {
  const data = SCORE_PARTS.map((p) => ({ name: SHORT[p.key], full: p.label, A: a.scores[p.key], B: b.scores[p.key] }));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data} outerRadius="68%" margin={{ left: 16, right: 16, top: 4, bottom: 4 }}>
        <PolarGrid stroke="#E7E9E4" />
        <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: '#202923', fontFamily: 'DM Sans, sans-serif' }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Tooltip content={<TipBox suffix="/100" />} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, fontFamily: 'DM Sans, sans-serif' }} />
        <Radar name={a.name} dataKey="A" stroke={SERIES.a} strokeWidth={2} fill={SERIES.a} fillOpacity={0.12} dot={{ r: 4, fill: SERIES.a, stroke: '#fff', strokeWidth: 2 }} animationDuration={600} />
        <Radar name={b.name} dataKey="B" stroke={SERIES.b} strokeWidth={2} fill={SERIES.b} fillOpacity={0.12} dot={{ r: 4, fill: SERIES.b, stroke: '#fff', strokeWidth: 2 }} animationDuration={600} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

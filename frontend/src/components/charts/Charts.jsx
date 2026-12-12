import {
  Bar, BarChart, CartesianGrid, Cell, Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, LabelList,
} from 'recharts';
import { SCORE_PARTS } from '../../utils/scoring';

// Validated categorical pair (light surface): A = blue-navy, B = teal.
export const SERIES = { a: '#2d5fa8', b: '#0d9488' };
const MUTED = '#cbd5e1';
const AXIS = { fontSize: 12, fill: '#64748b' };
const GRID = '#eef2f7';

function TipBox({ active, payload, label, suffix = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lift">
      <p className="mb-1 font-semibold text-navy-900">{label ?? payload[0].payload.name}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-slate-600">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload.fill }} />
          {p.name}: <span className="font-semibold text-slate-900">{p.value}{suffix}</span>
        </p>
      ))}
    </div>
  );
}

/** Six-part score breakdown for one locality (single series, horizontal bars). */
export function ScoreBreakdownChart({ scores }) {
  const data = SCORE_PARTS.map((p) => ({ name: `${p.label} (${p.weight}%)`, value: scores[p.key] }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 36, top: 4, bottom: 4 }} barCategoryGap={10}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" domain={[0, 100]} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" width={140} tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip content={<TipBox suffix="/100" />} cursor={{ fill: '#f1f5f9' }} />
        <Bar dataKey="value" name="Score" fill={SERIES.b} radius={[0, 4, 4, 0]} maxBarSize={18}>
          <LabelList dataKey="value" position="right" style={{ fontSize: 12, fill: '#334155', fontWeight: 600 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/**
 * One metric across all localities, with an optional highlighted locality.
 * Used for the dashboard overview and the details page context charts.
 */
export function RankingChart({ localities, value, highlightId, suffix = '', height = 300, name = 'Score' }) {
  const data = localities
    .map((l) => ({ name: l.name, id: String(l._id), value: value(l) }))
    .sort((a, b) => b.value - a.value);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ left: -12, right: 8, top: 16, bottom: 0 }} barCategoryGap="22%">
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="name" tick={{ ...AXIS, fontSize: 11 }} interval={0} angle={-35} textAnchor="end" height={70} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip content={<TipBox suffix={suffix} />} cursor={{ fill: '#f1f5f9' }} />
        <Bar dataKey="value" name={name} radius={[4, 4, 0, 0]} maxBarSize={32}>
          {data.map((d) => (
            <Cell key={d.id} fill={!highlightId || d.id === String(highlightId) ? SERIES.b : MUTED} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Grouped bars: the six score components for two localities. */
export function CompareBarChart({ a, b }) {
  const data = SCORE_PARTS.map((p) => ({ name: p.label, A: a.scores[p.key], B: b.scores[p.key] }));
  data.push({ name: 'Overall', A: a.scores.overall, B: b.scores.overall });
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ left: -12, right: 8, top: 8, bottom: 0 }} barGap={2} barCategoryGap="24%">
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="name" tick={{ ...AXIS, fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={60} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip content={<TipBox suffix="/100" />} cursor={{ fill: '#f1f5f9' }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 4 }} />
        <Bar dataKey="A" name={a.name} fill={SERIES.a} radius={[4, 4, 0, 0]} maxBarSize={22} />
        <Bar dataKey="B" name={b.name} fill={SERIES.b} radius={[4, 4, 0, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Radar profile of two localities across the six score components. */
export function CompareRadarChart({ a, b }) {
  const data = SCORE_PARTS.map((p) => ({ name: p.label, A: a.scores[p.key], B: b.scores[p.key] }));
  return (
    <ResponsiveContainer width="100%" height={320}>
      <RadarChart data={data} outerRadius="62%" margin={{ left: 24, right: 24, top: 8, bottom: 8 }}>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Tooltip content={<TipBox suffix="/100" />} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Radar name={a.name} dataKey="A" stroke={SERIES.a} strokeWidth={2} fill={SERIES.a} fillOpacity={0.15} dot={{ r: 4, fill: SERIES.a, stroke: '#fff', strokeWidth: 2 }} />
        <Radar name={b.name} dataKey="B" stroke={SERIES.b} strokeWidth={2} fill={SERIES.b} fillOpacity={0.15} dot={{ r: 4, fill: SERIES.b, stroke: '#fff', strokeWidth: 2 }} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

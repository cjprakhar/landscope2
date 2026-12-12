import { Link } from 'react-router-dom';

export default function StatCard({ icon: Icon, label, value, hint, accent = 'bg-navy-50 text-navy-700', to }) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`rounded-xl p-2 ${accent}`}><Icon className="h-[18px] w-[18px]" /></span>
      </div>
      <p className="mt-3 truncate text-2xl font-extrabold text-navy-900">{value}</p>
      {hint && <p className="mt-0.5 truncate text-xs text-slate-500">{hint}</p>}
    </>
  );
  return to ? (
    <Link to={to} className="card block p-5 transition hover:-translate-y-0.5 hover:shadow-lift">{body}</Link>
  ) : (
    <div className="card p-5">{body}</div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card p-5">
      <div className="skeleton h-4 w-1/2" />
      <div className="skeleton mt-4 h-7 w-2/3" />
      <div className="skeleton mt-2 h-3 w-1/3" />
    </div>
  );
}

import { Link } from 'react-router-dom';

export default function StatCard({ icon: Icon, label, value, hint, accent = 'bg-forest-50 text-forest', to }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${accent}`}><Icon className="h-[18px] w-[18px]" /></span>
      </div>
      <p className="num mt-3 truncate text-[28px] font-semibold leading-none text-ink">{value}</p>
      {hint && <p className="mt-2 truncate text-xs text-muted">{hint}</p>}
    </>
  );
  return to ? (
    <Link to={to} className="card card-hover block p-5">{body}</Link>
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

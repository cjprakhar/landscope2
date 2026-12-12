import { Link } from 'react-router-dom';
import { Wind, ShieldCheck, Trees } from 'lucide-react';
import { Logo } from '../common/ui';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-4 py-8 sm:px-10">
        <Link to="/" className="w-fit"><Logo /></Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>}
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-navy-900 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(20,184,166,0.25),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(45,95,168,0.35),transparent_45%)]" />
        <div className="relative flex h-full flex-col justify-center px-16">
          <h2 className="text-4xl font-extrabold leading-tight text-white">Know the neighbourhood<br />before you move in.</h2>
          <p className="mt-4 max-w-md text-navy-200">Compare air quality, flood risk, safety, prices, connectivity and greenery across Bengaluru localities.</p>
          <div className="mt-10 space-y-3">
            {[[Wind, 'Air quality at a glance'], [ShieldCheck, 'Transparent, weighted scores'], [Trees, 'Green spaces & parks']].map(([Icon, t]) => (
              <div key={t} className="flex w-fit items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10">
                <Icon className="h-5 w-5 text-teal-400" /> {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

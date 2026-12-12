import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Logo } from '../components/common/ui';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <Logo />
      <Compass className="mt-10 h-14 w-14 text-teal-600" />
      <h1 className="mt-4 text-5xl font-extrabold">404</h1>
      <p className="mt-2 text-slate-500">This page doesn&apos;t exist. Let&apos;s get you back on the map.</p>
      <div className="mt-6 flex gap-2">
        <Link to="/" className="btn-outline">Home</Link>
        <Link to="/dashboard" className="btn-primary">Dashboard</Link>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Logo } from '../common/ui';
import { SAMPLE_DATA_NOTE } from '../../utils/scoring';

export default function Footer() {
  return (
    <footer className="mt-24 bg-forest-deep text-white/80">
      <div className="page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            LandScope helps you understand Bengaluru&apos;s neighbourhoods side by side — air, flooding, safety, prices,
            connectivity and green space — before you decide where to live. A MERN-stack college project.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Explore</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/dashboard" className="hover:text-white">All neighbourhoods</Link></li>
            <li><Link to="/compare" className="hover:text-white">Compare localities</Link></li>
            <li><Link to="/localities" className="hover:text-white">Map</Link></li>
            <li><Link to="/favorites" className="hover:text-white">Saved neighbourhoods</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Account</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/login" className="hover:text-white">Log in</Link></li>
            <li><Link to="/register" className="hover:text-white">Create an account</Link></li>
            <li><Link to="/profile" className="hover:text-white">Profile</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="page flex flex-col gap-2 py-6 text-xs text-white/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} LandScope. {SAMPLE_DATA_NOTE}</p>
          <p>
            Photos: Wikimedia Commons contributors (CC BY-SA / CC0, see{' '}
            <a href="https://github.com/cjprakhar/landscope2/blob/main/frontend/public/images/localities/CREDITS.md" target="_blank" rel="noreferrer" className="underline hover:text-white">credits</a>). Map data © OpenStreetMap contributors.
          </p>
        </div>
      </div>
    </footer>
  );
}

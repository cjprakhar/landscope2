import { Link, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Mail, ShieldCheck, UserRound, CalendarDays } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { Badge } from '../components/common/ui';
import { formatDate } from '../utils/format';

export default function Profile() {
  const { user, logout } = useAuth();
  const { count } = useFavorites();
  const navigate = useNavigate();
  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm font-medium text-teal-700">Profile</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Your account</h1>
      </div>
      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-navy-900 to-navy-700" />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-navy-700 to-teal-600 text-2xl font-bold text-white">
            {initials}
          </div>
          <h2 className="mt-3 text-xl font-bold">{user.name}</h2>
          <Badge tone={user.role === 'ADMIN' ? 'teal' : 'slate'} className="mt-1">{user.role}</Badge>
          <dl className="mt-6 divide-y divide-slate-100 text-sm">
            {[
              [UserRound, 'Name', user.name],
              [Mail, 'Email', user.email],
              [ShieldCheck, 'Role', user.role === 'ADMIN' ? 'Administrator' : 'User'],
              [CalendarDays, 'Member since', formatDate(user.createdAt)],
              [Heart, 'Saved localities', count],
            ].map(([Icon, k, v]) => (
              <div key={k} className="flex items-center gap-3 py-3">
                <Icon className="h-4 w-4 text-slate-400" />
                <dt className="w-32 text-slate-500">{k}</dt>
                <dd className="min-w-0 flex-1 truncate font-medium text-navy-900">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/favorites" className="btn-outline"><Heart className="h-4 w-4" /> View favourites</Link>
            <button
              className="btn-danger"
              onClick={() => {
                logout();
                navigate('/login', { replace: true });
              }}
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Heart, LayoutDashboard, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { Badge } from '../components/common/ui';
import { PageContainer } from '../components/layout/AppLayout';
import { formatDate } from '../utils/format';

export default function Profile() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useFavorites();
  const navigate = useNavigate();
  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <PageContainer>
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">Profile</p>
        <h1 className="display mt-3 text-[40px] sm:text-[52px]">Your account.</h1>

        <div className="card mt-8 overflow-hidden">
          <div className="h-24 bg-forest-deep bg-[radial-gradient(circle_at_85%_20%,rgba(196,154,82,.35),transparent_55%)]" />
          <div className="px-6 pb-6 sm:px-8">
            <div className="-mt-10 flex h-20 w-20 items-center justify-center rounded-[18px] border-4 border-white bg-forest font-display text-3xl text-white shadow-card">
              {initials}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl text-ink">{user.name}</h2>
              <Badge tone={isAdmin ? 'brand' : 'neutral'}>{isAdmin ? 'Administrator' : 'Member'}</Badge>
            </div>
            <dl className="mt-6 divide-y divide-line text-sm">
              {[
                [UserRound, 'Name', user.name],
                [Mail, 'Email', user.email],
                [ShieldCheck, 'Role', isAdmin ? 'Administrator' : 'User'],
                [CalendarDays, 'Member since', formatDate(user.createdAt)],
                [Heart, 'Saved neighbourhoods', count],
              ].map(([Icon, k, v]) => (
                <div key={k} className="flex items-center gap-3 py-3.5">
                  <Icon className="h-4 w-4 shrink-0 text-muted" />
                  <dt className="w-28 shrink-0 text-muted sm:w-44">{k}</dt>
                  <dd className="min-w-0 flex-1 truncate font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/favorites" className="btn-secondary"><Heart className="h-4 w-4" /> Saved neighbourhoods</Link>
              {isAdmin && <Link to="/admin" className="btn-secondary"><LayoutDashboard className="h-4 w-4" /> Admin panel</Link>}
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
    </PageContainer>
  );
}

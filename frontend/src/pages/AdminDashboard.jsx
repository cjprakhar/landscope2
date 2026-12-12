import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2, Heart, LayoutGrid, LogOut, MapPinned, Pencil, Plus, RefreshCw, Search, ShieldCheck, Trash2, Users,
} from 'lucide-react';
import StatCard, { StatCardSkeleton } from '../components/dashboard/StatCard';
import LocalityForm from '../components/dashboard/LocalityForm';
import LocalityImage from '../components/locality/LocalityImage';
import { Badge, ConfirmDialog, EmptyState, ErrorState, SampleDataNote, SectionHeader } from '../components/common/ui';
import { AqiBadge, RiskBadge } from '../components/locality/Indicators';
import { PageContainer } from '../components/layout/AppLayout';
import { useToast } from '../components/common/Toast';
import { useAuth } from '../context/AuthContext';
import { adminService, localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { formatDate, formatINR } from '../utils/format';

const SECTIONS = [
  { key: 'overview', label: 'Overview', icon: LayoutGrid },
  { key: 'localities', label: 'Locality Management', icon: Building2 },
  { key: 'users', label: 'User Management', icon: Users },
];

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input pl-10" aria-label={placeholder} />
    </div>
  );
}

function RowActions({ l, onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <button onClick={() => onEdit(l)} className="btn-icon h-9 w-9" aria-label={`Edit ${l.name}`} title="Edit"><Pencil className="h-4 w-4" /></button>
      <button onClick={() => onDelete(l)} className="btn-icon h-9 w-9 text-danger hover:bg-danger-bg hover:text-danger" aria-label={`Delete ${l.name}`} title="Delete"><Trash2 className="h-4 w-4" /></button>
    </div>
  );
}

export default function AdminDashboard() {
  const toast = useToast();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [section, setSection] = useState('overview');
  const [q, setQ] = useState('');
  const [uq, setUq] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, locality = edit
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const stats = useAsync(() => adminService.stats(), []);
  const localities = useAsync(() => adminService.localities(), []);
  const users = useAsync(() => adminService.users(), []);

  const refreshAll = useCallback(() => {
    stats.reload();
    localities.reload();
    users.reload();
  }, [stats, localities, users]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (localities.data || []).filter((l) => !term || l.name.toLowerCase().includes(term) || l.city.toLowerCase().includes(term));
  }, [localities.data, q]);

  const filteredUsers = useMemo(() => {
    const term = uq.trim().toLowerCase();
    return (users.data || []).filter((u) => !term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term));
  }, [users.data, uq]);

  const save = async (payload) => {
    if (editing?._id) {
      await localityService.update(editing._id, payload);
      toast.success(`${payload.name} updated`);
    } else {
      await localityService.create(payload);
      toast.success(`${payload.name} added`);
    }
    setEditing(null);
    refreshAll();
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const r = await localityService.remove(toDelete._id);
      toast.success(`${toDelete.name} deleted${r.removedFavorites ? ` (${r.removedFavorites} favourite references removed)` : ''}`);
      setToDelete(null);
      refreshAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const doLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const s = stats.data;
  const go = (key) => {
    setSection(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navBtn = (active) =>
    `flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-colors ${
      active ? 'bg-forest text-white shadow-card' : 'text-muted hover:bg-white hover:text-ink'
    }`;

  return (
    <PageContainer>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Admin console</p>
          <h1 className="display mt-3 text-[40px] sm:text-[52px]">Manage LandScope data.</h1>
          <p className="mt-2 text-muted">Changes save to the database and appear across the app immediately.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={refreshAll}><RefreshCw className="h-4 w-4" /> Refresh</button>
          <button className="btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Add locality</button>
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        {/* Section navigation: sidebar on desktop, scrollable pill row on mobile */}
        <nav aria-label="Admin sections" className="lg:sticky lg:top-24 lg:self-start">
          <div className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:flex-col lg:rounded-card lg:border lg:border-line lg:bg-canvas lg:p-2">
            {SECTIONS.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => go(key)} className={navBtn(section === key)} aria-current={section === key ? 'page' : undefined}>
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
            <div className="hidden border-t border-line lg:my-1 lg:block" />
            <button onClick={doLogout} className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[10px] px-3.5 py-2.5 text-sm font-medium text-danger transition-colors hover:bg-danger-bg">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
          <p className="mt-3 hidden truncate px-2 text-xs text-muted lg:block">Signed in as {user?.email}</p>
        </nav>

        <div className="min-w-0 space-y-6">
          {section === 'overview' && (
            <>
              {stats.error ? (
                <ErrorState message={stats.error.message} onRetry={stats.reload} />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {stats.loading || !s ? (
                    Array.from({ length: 4 }, (_, i) => <StatCardSkeleton key={i} />)
                  ) : (
                    <>
                      <StatCard icon={Users} label="Registered users" value={s.users} hint={`${s.admins} admin${s.admins === 1 ? '' : 's'}`} />
                      <StatCard icon={Building2} label="Localities" value={s.localities} hint={`Across ${s.cities} cit${s.cities === 1 ? 'y' : 'ies'}`} accent="bg-info-bg text-info" />
                      <StatCard icon={Heart} label="Favourites saved" value={s.favorites} hint={s.topFavorited?.[0] ? `Most saved: ${s.topFavorited[0].name}` : 'None yet'} accent="bg-gold-light text-gold-dark" />
                      <StatCard icon={MapPinned} label="Last data update" value={s.lastUpdated ? formatDate(s.lastUpdated.updatedAt) : '—'} hint={s.lastUpdated?.name} accent="bg-sage-light text-forest" />
                    </>
                  )}
                </div>
              )}

              <div className="grid gap-6 xl:grid-cols-2">
                <section className="card p-5 sm:p-6">
                  <SectionHeader title="Most saved neighbourhoods" subtitle="By number of users who saved them" />
                  {s?.topFavorited?.length ? (
                    <ul className="space-y-2">
                      {s.topFavorited.map((t, i) => (
                        <li key={t.slug} className="flex items-center gap-3 rounded-[10px] bg-canvas px-3 py-2.5 text-sm">
                          <span className="num w-5 text-center text-xs text-muted">{i + 1}</span>
                          <Link to={`/localities/${t.slug}`} className="min-w-0 flex-1 truncate font-medium text-ink hover:text-forest">{t.name}</Link>
                          <span className="num flex items-center gap-1 text-muted"><Heart className="h-3.5 w-3.5 text-gold" /> {t.count}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-[10px] bg-canvas px-4 py-6 text-center text-sm text-muted">No neighbourhoods have been saved yet.</p>
                  )}
                </section>
                <section className="card p-5 sm:p-6">
                  <SectionHeader title="Quick actions" />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <button onClick={() => setEditing({})} className="flex items-center gap-3 rounded-[12px] border border-line p-4 text-left transition-colors hover:border-forest/30 hover:bg-forest-50">
                      <Plus className="h-5 w-5 text-forest" /><span className="text-sm font-semibold text-ink">Add a locality</span>
                    </button>
                    <button onClick={() => go('localities')} className="flex items-center gap-3 rounded-[12px] border border-line p-4 text-left transition-colors hover:border-forest/30 hover:bg-forest-50">
                      <Building2 className="h-5 w-5 text-forest" /><span className="text-sm font-semibold text-ink">Edit localities</span>
                    </button>
                    <button onClick={() => go('users')} className="flex items-center gap-3 rounded-[12px] border border-line p-4 text-left transition-colors hover:border-forest/30 hover:bg-forest-50">
                      <Users className="h-5 w-5 text-forest" /><span className="text-sm font-semibold text-ink">View users</span>
                    </button>
                    <Link to="/dashboard" className="flex items-center gap-3 rounded-[12px] border border-line p-4 transition-colors hover:border-forest/30 hover:bg-forest-50">
                      <MapPinned className="h-5 w-5 text-forest" /><span className="text-sm font-semibold text-ink">Open the public view</span>
                    </Link>
                  </div>
                  <div className="mt-4"><SampleDataNote /></div>
                </section>
              </div>
            </>
          )}

          {section === 'localities' && (
            <section className="card p-4 sm:p-6" aria-labelledby="loc-title">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 id="loc-title" className="font-display text-2xl text-ink">Locality management</h2>
                  <p className="text-sm text-muted"><span className="num">{localities.data?.length ?? '…'}</span> localities in the database</p>
                </div>
                <SearchBox value={q} onChange={setQ} placeholder="Search localities…" />
              </div>

              {localities.error ? (
                <ErrorState message={localities.error.message} onRetry={localities.reload} />
              ) : localities.loading && !localities.data ? (
                <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <div key={i} className="skeleton h-16" />)}</div>
              ) : filtered.length === 0 ? (
                <EmptyState title="No localities" message={q ? `Nothing matches “${q}”.` : 'Add your first locality or run the seed script.'} action={<button className="btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Add locality</button>} />
              ) : (
                <>
                  {/* Desktop / tablet table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[760px] text-left text-sm">
                      <thead className="border-b border-line text-[11px] uppercase tracking-[0.12em] text-muted">
                        <tr>
                          <th className="py-3 pl-2 pr-3 font-semibold">Locality</th>
                          <th className="px-3 py-3 font-semibold">Score</th>
                          <th className="px-3 py-3 font-semibold">AQI</th>
                          <th className="px-3 py-3 font-semibold">Flood risk</th>
                          <th className="px-3 py-3 font-semibold">Safety</th>
                          <th className="whitespace-nowrap px-3 py-3 font-semibold">₹ / sq. ft.</th>
                          <th className="px-3 py-3 font-semibold">Updated</th>
                          <th className="py-3 pl-3 pr-2 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {filtered.map((l) => (
                          <tr key={l._id} className="transition-colors hover:bg-canvas">
                            <td className="py-3 pl-2 pr-3">
                              <div className="flex items-center gap-3">
                                <LocalityImage locality={l} className="h-11 w-16 shrink-0 rounded-[8px]" sizes="64px" />
                                <div className="min-w-0">
                                  <Link to={`/localities/${l.slug}`} className="font-semibold text-ink hover:text-forest">{l.name}</Link>
                                  <p className="text-xs text-muted">{l.city}, {l.state}</p>
                                </div>
                              </div>
                            </td>
                            <td className="num px-3 py-3 font-semibold text-ink">{l.scores.overall}</td>
                            <td className="px-3 py-3"><AqiBadge aqi={l.airQuality.aqi} /></td>
                            <td className="px-3 py-3"><RiskBadge risk={l.waterlogging.risk} /></td>
                            <td className="num px-3 py-3">{l.safety.score}</td>
                            <td className="num px-3 py-3">{formatINR(l.property.pricePerSqFt)}</td>
                            <td className="px-3 py-3 text-muted">{formatDate(l.updatedAt)}</td>
                            <td className="py-3 pl-3 pr-2"><RowActions l={l} onEdit={setEditing} onDelete={setToDelete} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <ul className="space-y-3 md:hidden">
                    {filtered.map((l) => (
                      <li key={l._id} className="rounded-[12px] border border-line p-3">
                        <div className="flex items-center gap-3">
                          <LocalityImage locality={l} className="h-14 w-20 shrink-0 rounded-[8px]" sizes="80px" />
                          <div className="min-w-0 flex-1">
                            <Link to={`/localities/${l.slug}`} className="block truncate font-semibold text-ink">{l.name}</Link>
                            <p className="truncate text-xs text-muted">{l.city} · updated {formatDate(l.updatedAt)}</p>
                          </div>
                          <span className="num rounded-full bg-forest-50 px-2 py-0.5 text-sm font-semibold text-forest">{l.scores.overall}</span>
                        </div>
                        <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                          <div><dt className="text-muted">AQI</dt><dd className="num mt-0.5 font-semibold text-ink">{l.airQuality.aqi}</dd></div>
                          <div><dt className="text-muted">Safety</dt><dd className="num mt-0.5 font-semibold text-ink">{l.safety.score}</dd></div>
                          <div><dt className="text-muted">₹ / sq. ft.</dt><dd className="num mt-0.5 font-semibold text-ink">{formatINR(l.property.pricePerSqFt)}</dd></div>
                        </dl>
                        <div className="mt-3 flex items-center justify-between border-t border-line pt-2">
                          <RiskBadge risk={l.waterlogging.risk} />
                          <RowActions l={l} onEdit={setEditing} onDelete={setToDelete} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}

          {section === 'users' && (
            <section className="card p-4 sm:p-6" aria-labelledby="users-title">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 id="users-title" className="font-display text-2xl text-ink">User management</h2>
                  <p className="text-sm text-muted"><span className="num">{users.data?.length ?? '…'}</span> registered accounts</p>
                </div>
                <SearchBox value={uq} onChange={setUq} placeholder="Search users…" />
              </div>

              {users.error ? (
                <ErrorState message={users.error.message} onRetry={users.reload} />
              ) : users.loading && !users.data ? (
                <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-12" />)}</div>
              ) : filteredUsers.length === 0 ? (
                <EmptyState icon={Users} title="No users" message={uq ? `Nothing matches “${uq}”.` : 'No accounts have been registered yet.'} />
              ) : (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[620px] text-left text-sm">
                      <thead className="border-b border-line text-[11px] uppercase tracking-[0.12em] text-muted">
                        <tr>
                          <th className="py-3 pl-2 pr-3 font-semibold">Name</th>
                          <th className="px-3 py-3 font-semibold">Email</th>
                          <th className="px-3 py-3 font-semibold">Role</th>
                          <th className="px-3 py-3 font-semibold">Saved</th>
                          <th className="py-3 pl-3 pr-2 font-semibold">Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {filteredUsers.map((u) => (
                          <tr key={u.id} className="transition-colors hover:bg-canvas">
                            <td className="py-3 pl-2 pr-3 font-semibold text-ink">{u.name}</td>
                            <td className="px-3 py-3 text-muted">{u.email}</td>
                            <td className="px-3 py-3"><Badge tone={u.role === 'ADMIN' ? 'brand' : 'neutral'}>{u.role === 'ADMIN' ? 'Admin' : 'User'}</Badge></td>
                            <td className="num px-3 py-3">{u.favorites}</td>
                            <td className="py-3 pl-3 pr-2 text-muted">{formatDate(u.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <ul className="space-y-3 md:hidden">
                    {filteredUsers.map((u) => (
                      <li key={u.id} className="rounded-[12px] border border-line p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-semibold text-ink">{u.name}</p>
                          <Badge tone={u.role === 'ADMIN' ? 'brand' : 'neutral'}>{u.role === 'ADMIN' ? 'Admin' : 'User'}</Badge>
                        </div>
                        <p className="mt-0.5 truncate text-sm text-muted">{u.email}</p>
                        <p className="mt-2 text-xs text-muted"><span className="num">{u.favorites}</span> saved · joined {formatDate(u.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="mt-4 text-xs text-muted">Roles can only be changed with the server-side <code className="rounded bg-canvas px-1">npm run create-admin</code> script.</p>
            </section>
          )}
        </div>
      </div>

      <LocalityForm open={editing !== null} locality={editing?._id ? editing : null} onClose={() => setEditing(null)} onSubmit={save} />
      <ConfirmDialog
        open={!!toDelete}
        danger
        busy={deleting}
        title={`Delete ${toDelete?.name}?`}
        message="This permanently removes the locality and any users' favourites that reference it. This cannot be undone."
        confirmLabel="Delete locality"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </PageContainer>
  );
}

import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Heart, MapPinned, Plus, Pencil, Trash2, Search, ShieldCheck, RefreshCw } from 'lucide-react';
import StatCard, { StatCardSkeleton } from '../components/dashboard/StatCard';
import LocalityForm from '../components/dashboard/LocalityForm';
import { Badge, ConfirmDialog, EmptyState, ErrorState, SectionHeader } from '../components/common/ui';
import { AqiBadge, RiskBadge } from '../components/locality/Indicators';
import { useToast } from '../components/common/Toast';
import { adminService, localityService } from '../services/api';
import useAsync from '../hooks/useAsync';
import { formatDate, formatINR } from '../utils/format';

export default function AdminDashboard() {
  const toast = useToast();
  const [tab, setTab] = useState('localities');
  const [q, setQ] = useState('');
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
    const term = q.trim().toLowerCase();
    return (users.data || []).filter((u) => !term || u.name.toLowerCase().includes(term) || u.email.includes(term));
  }, [users.data, q]);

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

  const s = stats.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-1 text-sm font-medium text-teal-700"><ShieldCheck className="h-4 w-4" /> Admin panel</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Manage LandScope data</h1>
          <p className="mt-1 text-slate-500">Changes are saved to the database and appear immediately across the app.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-outline" onClick={refreshAll}><RefreshCw className="h-4 w-4" /> Refresh</button>
          <button className="btn-accent" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Add locality</button>
        </div>
      </div>

      {stats.error ? (
        <ErrorState message={stats.error.message} onRetry={stats.reload} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.loading || !s ? (
            Array.from({ length: 4 }, (_, i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatCard icon={Users} label="Registered users" value={s.users} hint={`${s.admins} admin${s.admins === 1 ? '' : 's'}`} />
              <StatCard icon={Building2} label="Localities" value={s.localities} hint={`Across ${s.cities} cit${s.cities === 1 ? 'y' : 'ies'}`} accent="bg-teal-50 text-teal-600" />
              <StatCard icon={Heart} label="Favourites saved" value={s.favorites} hint={s.topFavorited?.[0] ? `Most saved: ${s.topFavorited[0].name}` : 'None yet'} accent="bg-rose-50 text-rose-600" />
              <StatCard icon={MapPinned} label="Last data update" value={s.lastUpdated ? formatDate(s.lastUpdated.updatedAt) : '—'} hint={s.lastUpdated?.name} accent="bg-amber-50 text-amber-600" />
            </>
          )}
        </div>
      )}

      <section className="card p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-xl bg-slate-100 p-1" role="tablist">
            {[['localities', `Localities (${localities.data?.length ?? '…'})`], ['users', `Users (${users.data?.length ?? '…'})`]].map(([k, label]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === k ? 'bg-white text-navy-900 shadow' : 'text-slate-500 hover:text-navy-900'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === 'localities' ? 'Search localities…' : 'Search users…'} className="input pl-9" aria-label="Search" />
          </div>
        </div>

        {tab === 'localities' ? (
          localities.error ? (
            <ErrorState message={localities.error.message} onRetry={localities.reload} />
          ) : localities.loading && !localities.data ? (
            <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <div key={i} className="skeleton h-14" />)}</div>
          ) : filtered.length === 0 ? (
            <EmptyState title="No localities" message={q ? `Nothing matches “${q}”.` : 'Add your first locality or run the seed script.'} action={<button className="btn-accent" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Add locality</button>} />
          ) : (
            <div className="-mx-4 overflow-x-auto sm:mx-0">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Locality</th>
                    <th className="px-3 py-3 font-semibold">Score</th>
                    <th className="px-3 py-3 font-semibold">AQI</th>
                    <th className="px-3 py-3 font-semibold">Flood risk</th>
                    <th className="px-3 py-3 font-semibold">Safety</th>
                    <th className="px-3 py-3 font-semibold">₹ / sq. ft.</th>
                    <th className="px-3 py-3 font-semibold">Updated</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((l) => (
                    <tr key={l._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <Link to={`/localities/${l.slug}`} className="font-semibold text-navy-900 hover:text-teal-700">{l.name}</Link>
                        <p className="text-xs text-slate-400">{l.city}, {l.state}</p>
                      </td>
                      <td className="px-3 py-3 font-bold text-navy-900">{l.scores.overall}</td>
                      <td className="px-3 py-3"><AqiBadge aqi={l.airQuality.aqi} /></td>
                      <td className="px-3 py-3"><RiskBadge risk={l.waterlogging.risk} /></td>
                      <td className="px-3 py-3">{l.safety.score}</td>
                      <td className="px-3 py-3">{formatINR(l.property.pricePerSqFt)}</td>
                      <td className="px-3 py-3 text-slate-500">{formatDate(l.updatedAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => setEditing(l)} className="btn-ghost px-2.5 py-2" aria-label={`Edit ${l.name}`} title="Edit"><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => setToDelete(l)} className="btn-ghost px-2.5 py-2 text-red-600 hover:bg-red-50 hover:text-red-700" aria-label={`Delete ${l.name}`} title="Delete"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : users.error ? (
          <ErrorState message={users.error.message} onRetry={users.reload} />
        ) : users.loading && !users.data ? (
          <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-12" />)}</div>
        ) : (
          <div className="-mx-4 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-3 py-3 font-semibold">Email</th>
                  <th className="px-3 py-3 font-semibold">Role</th>
                  <th className="px-3 py-3 font-semibold">Favourites</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-navy-900">{u.name}</td>
                    <td className="px-3 py-3 text-slate-600">{u.email}</td>
                    <td className="px-3 py-3"><Badge tone={u.role === 'ADMIN' ? 'teal' : 'slate'}>{u.role}</Badge></td>
                    <td className="px-3 py-3">{u.favorites}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 pt-3 text-xs text-slate-400">Roles can only be changed with the server-side <code>npm run create-admin</code> script.</p>
          </div>
        )}
      </section>

      {s?.topFavorited?.length > 0 && (
        <section className="card p-5">
          <SectionHeader title="Most saved localities" />
          <ul className="space-y-2">
            {s.topFavorited.map((t) => (
              <li key={t.slug} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm">
                <Link to={`/localities/${t.slug}`} className="font-medium text-navy-900 hover:text-teal-700">{t.name}</Link>
                <span className="flex items-center gap-1 text-slate-500"><Heart className="h-3.5 w-3.5 text-rose-500" /> {t.count}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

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
    </div>
  );
}

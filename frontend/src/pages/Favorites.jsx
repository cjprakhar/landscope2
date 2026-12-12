import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import LocalityCard, { LocalityCardSkeleton } from '../components/locality/LocalityCard';
import { EmptyState, ErrorState } from '../components/common/ui';
import { useFavorites } from '../context/FavoritesContext';
import { favoriteService } from '../services/api';
import useAsync from '../hooks/useAsync';

export default function Favorites() {
  const { isFavorite, version } = useFavorites();
  // Refetch whenever a favourite is added/removed anywhere in the app.
  const { data, loading, error, reload } = useAsync(() => favoriteService.list().then((r) => r.data), [version]);
  const items = (data || []).filter((l) => isFavorite(l._id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-teal-700">Favourites</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Your saved localities</h1>
          <p className="mt-1 text-slate-500">Private to your account and stored in the database.</p>
        </div>
        {items.length >= 2 && (
          <Link to={`/compare?first=${items[0].slug}&second=${items[1].slug}`} className="btn-primary">Compare first two</Link>
        )}
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : loading && !data ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <LocalityCardSkeleton key={i} />)}</div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourites yet"
          message="Tap the heart on any locality to save it here."
          action={<Link to="/dashboard" className="btn-primary">Browse localities</Link>}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((l) => <LocalityCard key={l._id} locality={l} />)}
        </div>
      )}
    </div>
  );
}

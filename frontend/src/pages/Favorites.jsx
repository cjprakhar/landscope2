import { Link } from 'react-router-dom';
import { Compass, GitCompareArrows, Heart } from 'lucide-react';
import LocalityCard, { LocalityCardSkeleton } from '../components/locality/LocalityCard';
import { ErrorState, SampleDataNote } from '../components/common/ui';
import { PageContainer } from '../components/layout/AppLayout';
import { useFavorites } from '../context/FavoritesContext';
import { favoriteService } from '../services/api';
import useAsync from '../hooks/useAsync';

export default function Favorites() {
  const { isFavorite, version } = useFavorites();
  // Refetch whenever a favourite is added/removed anywhere in the app.
  const { data, loading, error, reload } = useAsync(() => favoriteService.list().then((r) => r.data), [version]);
  const items = (data || []).filter((l) => isFavorite(l._id));

  return (
    <PageContainer>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="eyebrow">Saved</p>
          <h1 className="display mt-3 text-[40px] sm:text-[56px]">Your saved neighbourhoods.</h1>
          <p className="mt-3 text-[17px] text-muted">A private shortlist, stored with your account.</p>
        </div>
        {items.length >= 2 && (
          <Link to={`/compare?first=${items[0].slug}&second=${items[1].slug}`} className="btn-primary">
            <GitCompareArrows className="h-4 w-4" /> Compare first two
          </Link>
        )}
      </header>

      <div className="mt-8">
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : loading && !data ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <LocalityCardSkeleton key={i} />)}</div>
        ) : items.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-light text-gold-dark">
              <Heart className="h-7 w-7" />
            </span>
            <h2 className="display mt-5 text-3xl">Nothing saved yet.</h2>
            <p className="mt-2 max-w-md text-muted">Tap the heart on any neighbourhood to keep it here, then compare your shortlist side by side.</p>
            <Link to="/dashboard" className="btn-primary mt-6"><Compass className="h-4 w-4" /> Explore neighbourhoods</Link>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted"><span className="num font-semibold text-ink">{items.length}</span> saved {items.length === 1 ? 'neighbourhood' : 'neighbourhoods'}</p>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((l) => <LocalityCard key={l._id} locality={l} />)}
            </div>
            <div className="mt-6"><SampleDataNote /></div>
          </>
        )}
      </div>
    </PageContainer>
  );
}

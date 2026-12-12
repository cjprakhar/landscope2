import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { favoriteService } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from '../components/common/Toast';

const FavoritesContext = createContext(null);

/** Keeps the set of the current user's favourite locality ids so every heart button stays in sync. */
export function FavoritesProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [ids, setIds] = useState(() => new Set());
  const [pending, setPending] = useState(() => new Set());
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setIds(new Set());
      return;
    }
    favoriteService
      .list()
      .then((r) => setIds(new Set(r.ids)))
      .catch(() => {});
  }, [isAuthenticated]);

  const toggle = useCallback(
    async (locality) => {
      const id = String(locality._id);
      if (pending.has(id)) return;
      const wasFav = ids.has(id);
      // Optimistic update so the button responds instantly.
      setIds((s) => {
        const n = new Set(s);
        if (wasFav) n.delete(id);
        else n.add(id);
        return n;
      });
      setPending((p) => new Set(p).add(id));
      try {
        if (wasFav) await favoriteService.remove(id);
        else await favoriteService.add(id);
        toast.success(wasFav ? `${locality.name} removed from favourites` : `${locality.name} saved to favourites`);
        setVersion((v) => v + 1);
      } catch (err) {
        // 409 / 404 mean the server is already in the desired state.
        if (!(err.status === 409 && !wasFav) && !(err.status === 404 && wasFav)) {
          setIds((s) => {
            const n = new Set(s);
            if (wasFav) n.add(id);
            else n.delete(id);
            return n;
          });
          toast.error(err.message);
        }
      } finally {
        setPending((p) => {
          const n = new Set(p);
          n.delete(id);
          return n;
        });
      }
    },
    [ids, pending, toast]
  );

  const value = useMemo(
    () => ({ isFavorite: (id) => ids.has(String(id)), isPending: (id) => pending.has(String(id)), toggle, count: ids.size, version }),
    [ids, pending, toggle, version]
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>');
  return ctx;
}

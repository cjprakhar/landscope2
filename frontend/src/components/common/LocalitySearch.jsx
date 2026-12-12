import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { localityService } from '../../services/api';
import { localityImage } from '../../utils/localityImages';
import { Spinner } from './ui';

/**
 * Locality search backed by GET /api/localities/search.
 * Suggestions open the details page; Enter with no highlighted suggestion
 * goes to the dashboard filtered by the query.
 */
export default function LocalitySearch({ variant = 'inline', autoFocus = false, onNavigate, placeholder = 'Search a neighbourhood, e.g. Indiranagar' }) {
  const navigate = useNavigate();
  const listId = useId();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef(null);

  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setResults([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    let live = true;
    const t = setTimeout(() => {
      localityService
        .search(term)
        .then((r) => live && setResults(r))
        .catch(() => live && setResults([]))
        .finally(() => live && setLoading(false));
    }, 200);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [q]);

  useEffect(() => {
    const close = (e) => rootRef.current && !rootRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const go = (path) => {
    setOpen(false);
    setQ('');
    onNavigate?.();
    navigate(path);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (active >= 0 && results[active]) return go(`/localities/${results[active].slug}`);
    const term = q.trim();
    return go(term ? `/dashboard?q=${encodeURIComponent(term)}` : '/dashboard');
  };

  const hero = variant === 'hero';
  const showList = open && q.trim();

  return (
    <form ref={rootRef} onSubmit={submit} role="search" className="relative w-full">
      <div className={hero ? 'flex items-center gap-2 rounded-card bg-white p-2 shadow-pop ring-1 ring-black/5' : 'relative'}>
        <div className="relative flex-1">
          <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted ${hero ? 'left-3 h-5 w-5' : 'left-3 h-4 w-4'}`} />
          <input
            value={q}
            autoFocus={autoFocus}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            aria-label="Search localities"
            role="combobox"
            aria-expanded={!!showList}
            aria-controls={listId}
            aria-autocomplete="list"
            className={hero ? 'h-12 w-full rounded-lg bg-transparent pl-11 pr-3 text-[15px] text-ink placeholder:text-muted/80 focus:outline-none' : 'input pl-9'}
          />
          {loading && <Spinner className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />}
        </div>
        {hero && (
          <button type="submit" className="btn-primary h-12 px-5">
            <span className="hidden sm:inline">Explore</span> <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {showList && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 z-50 mt-2 max-h-80 animate-fade-in overflow-y-auto rounded-card border border-line bg-white py-1.5 text-left shadow-pop">
          {!loading && results.length === 0 && <li className="px-4 py-3 text-sm text-muted">No localities match “{q.trim()}”.</li>}
          {results.slice(0, 6).map((l, i) => {
            const img = localityImage(l.slug);
            return (
              <li key={l._id} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(`/localities/${l.slug}`)}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left ${i === active ? 'bg-forest-50' : ''}`}
                >
                  <img src={img.src.replace('.webp', '-sm.webp')} onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} alt="" className="h-10 w-14 shrink-0 rounded-md bg-sage-light object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{l.name}</span>
                    <span className="flex items-center gap-1 text-xs text-muted"><MapPin className="h-3 w-3" /> {l.city}</span>
                  </span>
                  <span className="num rounded-md bg-forest-50 px-2 py-0.5 text-xs font-semibold text-forest">{l.scores.overall}</span>
                </button>
              </li>
            );
          })}
          {q.trim() && (
            <li>
              <button type="submit" className="flex w-full items-center gap-2 border-t border-line px-4 py-2.5 text-left text-sm font-medium text-forest hover:bg-forest-50">
                <Search className="h-4 w-4" /> Show all results for “{q.trim()}”
              </button>
            </li>
          )}
        </ul>
      )}
    </form>
  );
}

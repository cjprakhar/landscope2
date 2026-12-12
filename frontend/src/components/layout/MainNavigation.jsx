import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, LogOut, Menu, Search, ShieldCheck, UserRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';
import { Logo } from '../common/ui';
import LocalitySearch from '../common/LocalitySearch';

const LINKS = [
  { to: '/dashboard', label: 'Explore', match: (p) => p === '/dashboard' || /^\/localities\/.+/.test(p) },
  { to: '/compare', label: 'Compare', match: (p) => p === '/compare' },
  { to: '/localities', label: 'Map', match: (p) => p === '/localities' },
];

function useOutsideClose(ref, open, close) {
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && close();
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, open, close]);
}

function initialsOf(name = '') {
  return name.split(' ').filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

function SearchOverlay({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[700] animate-fade-in bg-forest-deep/35 px-4 pt-20 backdrop-blur-[2px] sm:pt-28" onClick={onClose}>
      <div className="mx-auto max-w-xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Search localities">
        <LocalitySearch variant="hero" autoFocus onNavigate={onClose} />
        <p className="mt-3 text-center text-xs text-white/80">Press Enter to see all matches · Esc to close</p>
      </div>
    </div>
  );
}

function UserMenu() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutsideClose(ref, open, () => setOpen(false));

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-[10px] py-1 pl-1 pr-2 transition hover:bg-forest-50" aria-haspopup="menu" aria-expanded={open} aria-label="Account menu">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-xs font-semibold text-white">{initialsOf(user.name)}</span>
        <span className="hidden max-w-[120px] truncate text-sm font-medium text-ink xl:block">{user.name.split(' ')[0]}</span>
        <ChevronDown className={`h-4 w-4 text-muted transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-60 animate-fade-in overflow-hidden rounded-card border border-line bg-white py-1.5 shadow-pop">
          <div className="border-b border-line px-4 pb-3 pt-2">
            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <Link role="menuitem" to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-forest-50">
            <UserRound className="h-4 w-4 text-muted" /> Profile
          </Link>
          <Link role="menuitem" to="/favorites" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-forest-50">
            <Heart className="h-4 w-4 text-muted" /> Saved neighbourhoods
          </Link>
          {isAdmin && (
            <Link role="menuitem" to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-forest-50">
              <ShieldCheck className="h-4 w-4 text-muted" /> Admin panel
            </Link>
          )}
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false);
              logout();
              navigate('/login', { replace: true });
            }}
            className="mt-1 flex w-full items-center gap-2.5 border-t border-line px-4 py-2.5 text-sm text-danger-ink hover:bg-danger-bg"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

function MobileMenu({ open, onClose }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { count } = useFavorites();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  if (!open) return null;

  const item = (to, label, extra) => (
    <Link
      key={to}
      to={to}
      onClick={onClose}
      className={`flex items-center justify-between rounded-[10px] px-3 py-3 text-[15px] font-medium ${pathname === to ? 'bg-forest-50 text-forest' : 'text-ink hover:bg-forest-50'}`}
    >
      {label}
      {extra}
    </Link>
  );

  return (
    <div className="fixed inset-0 top-16 z-[600] animate-fade-in bg-forest-deep/30 lg:hidden" onClick={onClose}>
      <nav id="mobile-menu" aria-label="Mobile navigation" className="max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-line bg-canvas px-4 pb-6 pt-4 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <LocalitySearch onNavigate={onClose} />
        <div className="mt-4 space-y-1">
          {LINKS.map((l) => item(l.to, l.label))}
          {isAuthenticated && item('/favorites', 'Saved neighbourhoods', count > 0 && <span className="num rounded-md bg-forest px-2 py-0.5 text-xs text-white">{count}</span>)}
          {isAdmin && item('/admin', 'Admin panel')}
        </div>
        <div className="mt-4 border-t border-line pt-4">
          {isAuthenticated ? (
            <div className="space-y-1">
              {item('/profile', `Profile · ${user.name}`)}
              <button
                onClick={() => {
                  onClose();
                  logout();
                  navigate('/login', { replace: true });
                }}
                className="flex w-full items-center gap-2 rounded-[10px] px-3 py-3 text-[15px] font-medium text-danger-ink hover:bg-danger-bg"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link to="/login" onClick={onClose} className="btn-secondary">Log in</Link>
              <Link to="/register" onClick={onClose} className="btn-primary">Sign up</Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}

export default function MainNavigation() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { count } = useFavorites();
  const { pathname } = useLocation();
  const links = isAdmin ? [...LINKS, { to: '/admin', label: 'Admin', match: (p) => p === '/admin' }] : LINKS;
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  // Close menus on navigation (state adjusted during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenu(false);
    setSearch(false);
  }

  // The overlays are siblings of <header>: its backdrop-filter would otherwise trap `position: fixed` children.
  return (
    <>
    <header className="sticky top-0 z-[650] border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="page flex h-16 items-center gap-4">
        <Link to="/" className="shrink-0" aria-label="LandScope home"><Logo /></Link>

        <nav aria-label="Main" className="hidden flex-1 items-center justify-center lg:flex">
          <ul className="flex items-center gap-1 rounded-[12px] border border-line bg-white p-1">
            {links.map(({ to, label, match }) => {
              const active = match(pathname);
              return (
                <li key={to}>
                  <NavLink to={to} aria-current={active ? 'page' : undefined} className={`block rounded-lg px-4 py-1.5 text-sm font-medium transition ${active ? 'bg-forest text-white' : 'text-muted hover:text-ink'}`}>
                    {label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <button className="btn-icon" onClick={() => setSearch(true)} aria-label="Search localities" title="Search">
            <Search className="h-[18px] w-[18px]" />
          </button>
          {isAuthenticated ? (
            <>
              <Link to="/favorites" className="btn-icon relative hidden sm:inline-flex" aria-label={`Saved neighbourhoods (${count})`} title="Saved neighbourhoods">
                <Heart className="h-[18px] w-[18px]" />
                {count > 0 && <span className="num absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-forest-deep">{count}</span>}
              </Link>
              <span className="mx-1 hidden h-6 w-px bg-line lg:block" aria-hidden="true" />
              <div className="hidden lg:block"><UserMenu /></div>
            </>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />
              <Link to="/login" className="btn-text">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </div>
          )}
          <button className="btn-icon lg:hidden" onClick={() => setMenu((m) => !m)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="mobile-menu">
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
    <MobileMenu open={menu} onClose={() => setMenu(false)} />
    <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  );
}

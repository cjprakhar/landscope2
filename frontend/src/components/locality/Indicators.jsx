import { Heart, Wind, Droplets } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Badge, Spinner } from '../common/ui';
import { aqiCategory, aqiTone, RISK_LABEL, RISK_TONES } from '../../utils/scoring';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';

export function AqiBadge({ aqi, showValue = true }) {
  return (
    <Badge tone={aqiTone(aqi)}>
      <Wind className="h-3 w-3" />
      {showValue && <span className="num">AQI {aqi} ·</span>}
      {aqiCategory(aqi)}
    </Badge>
  );
}

export function RiskBadge({ risk, prefix = '' }) {
  return (
    <Badge tone={RISK_TONES[risk]}>
      <Droplets className="h-3 w-3" />
      {prefix}
      {RISK_LABEL[risk] || risk}
    </Badge>
  );
}

/**
 * Heart toggle backed by the favourites API (MongoDB).
 * variant: 'overlay' (round button on a photo) | 'icon' | 'button'
 */
export function FavoriteButton({ locality, variant = 'icon' }) {
  const { isAuthenticated } = useAuth();
  const { isFavorite, isPending, toggle } = useFavorites();
  const location = useLocation();
  const fav = isFavorite(locality._id);
  const busy = isPending(locality._id);
  const label = fav ? `Remove ${locality.name} from saved neighbourhoods` : `Save ${locality.name}`;

  // Guests get a link to log in instead of a dead button.
  if (!isAuthenticated) {
    if (variant === 'button') {
      return (
        <Link to="/login" state={{ from: location.pathname }} className="btn-secondary">
          <Heart className="h-4 w-4" /> Log in to save
        </Link>
      );
    }
    return null;
  }

  const heart = <Heart key={String(fav)} className={`h-[18px] w-[18px] ${fav ? 'animate-heart fill-danger text-danger' : ''}`} />;
  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(locality);
  };

  if (variant === 'button') {
    return (
      <button onClick={onClick} disabled={busy} aria-pressed={fav} aria-label={label} className={fav ? 'btn border border-danger/30 bg-danger-bg text-danger-ink hover:bg-[#F7DEDE]' : 'btn-secondary'}>
        {busy ? <Spinner className="h-4 w-4" /> : heart}
        {fav ? 'Saved' : 'Save'}
      </button>
    );
  }
  const cls =
    variant === 'overlay'
      ? `flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-card backdrop-blur transition hover:scale-105 ${fav ? '' : 'text-ink'}`
      : `btn-icon ${fav ? '' : ''}`;
  return (
    <button onClick={onClick} disabled={busy} aria-pressed={fav} aria-label={label} title={label} className={cls}>
      {heart}
    </button>
  );
}

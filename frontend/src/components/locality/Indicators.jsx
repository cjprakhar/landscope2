import { Heart, Wind, Droplets } from 'lucide-react';
import { Badge, Spinner } from '../common/ui';
import { aqiCategory, aqiTone, RISK_TONES } from '../../utils/scoring';
import { useFavorites } from '../../context/FavoritesContext';

export function AqiBadge({ aqi, showValue = true }) {
  return (
    <Badge tone={aqiTone(aqi)}>
      <Wind className="h-3 w-3" />
      {showValue && `AQI ${aqi} · `}
      {aqiCategory(aqi)}
    </Badge>
  );
}

export function RiskBadge({ risk, prefix = '' }) {
  return (
    <Badge tone={RISK_TONES[risk]}>
      <Droplets className="h-3 w-3" />
      {prefix}
      {risk}
    </Badge>
  );
}

export function FavoriteButton({ locality, variant = 'icon' }) {
  const { isFavorite, isPending, toggle } = useFavorites();
  const fav = isFavorite(locality._id);
  const busy = isPending(locality._id);
  const label = fav ? `Remove ${locality.name} from favourites` : `Save ${locality.name} to favourites`;

  if (variant === 'button') {
    return (
      <button onClick={() => toggle(locality)} disabled={busy} className={fav ? 'btn bg-rose-50 text-rose-600 ring-1 ring-rose-200 hover:bg-rose-100' : 'btn-outline'} aria-pressed={fav} aria-label={label}>
        {busy ? <Spinner className="h-4 w-4" /> : <Heart className={`h-4 w-4 ${fav ? 'fill-rose-500 text-rose-500' : ''}`} />}
        {fav ? 'Saved' : 'Save'}
      </button>
    );
  }
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(locality);
      }}
      disabled={busy}
      aria-pressed={fav}
      aria-label={label}
      title={label}
      className={`rounded-full p-2 transition ${fav ? 'bg-rose-50 text-rose-500' : 'text-slate-400 hover:bg-slate-100 hover:text-rose-500'}`}
    >
      <Heart className={`h-5 w-5 ${fav ? 'fill-rose-500' : ''}`} />
    </button>
  );
}

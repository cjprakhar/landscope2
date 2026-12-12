import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { aqiCategory, scoreTone, TONE } from '../../utils/scoring';
import { formatINR } from '../../utils/format';
import { localityImage } from '../../utils/localityImages';

// Custom div-icon markers (avoids Leaflet's default image paths breaking under Vite).
function markerIcon(score, active) {
  const color = TONE[scoreTone(score)].hex;
  const size = active ? 42 : 36;
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 3px 10px rgba(16,59,48,.35);display:flex;align-items:center;justify-content:center;color:#fff;font:600 ${active ? 13 : 12}px Inter,sans-serif">${score}</div>`,
  });
}

function FitBounds({ points }) {
  const map = useMap();
  // Re-fit only when the set of coordinates actually changes, not on every render.
  const key = JSON.stringify(points);
  useEffect(() => {
    const pts = JSON.parse(key);
    if (pts.length > 1) map.fitBounds(pts, { padding: [44, 44] });
    else if (pts.length === 1) map.setView(pts[0], 13);
  }, [map, key]);
  return null;
}

/** Pans to and opens the popup of the focused locality (used by the map page list). */
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.latitude, target.longitude], 13, { duration: 0.6 });
  }, [map, target]);
  return null;
}

/**
 * Leaflet map of one or many localities (OpenStreetMap tiles, no API key).
 * `focusId` enlarges one marker; `flyTo` pans to a locality.
 */
export default function LocalityMap({ localities, focusId, flyTo, height = 420, showLinks = true, rounded = true }) {
  const points = localities.map((l) => [l.latitude, l.longitude]);
  const center = points[0] || [12.9716, 77.5946];

  return (
    <div className={`relative overflow-hidden ${rounded ? 'rounded-card border border-line' : ''}`} style={{ height }}>
      <MapContainer center={center} zoom={12} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        <FlyTo target={flyTo} />
        {localities.map((l) => (
          <Marker key={l._id} position={[l.latitude, l.longitude]} icon={markerIcon(l.scores.overall, String(l._id) === String(focusId))} title={l.name} alt={`${l.name} marker`}>
            <Popup minWidth={220}>
              <div className="w-[220px]">
                <img src={localityImage(l.slug).src.replace('.webp', '-sm.webp')} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="mb-2 h-24 w-full rounded-lg bg-sage-light object-cover" />
                <p className="font-display text-lg leading-tight text-ink">{l.name}</p>
                <p className="mb-2 text-[11px] text-muted">{l.city} · approximate location</p>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                  <dt className="text-muted">Overall</dt><dd className="num text-right font-semibold text-ink">{l.scores.overall}/100</dd>
                  <dt className="text-muted">AQI</dt><dd className="num text-right font-semibold text-ink">{l.airQuality.aqi} · {aqiCategory(l.airQuality.aqi)}</dd>
                  <dt className="text-muted">Safety</dt><dd className="num text-right font-semibold text-ink">{l.safety.score}/100</dd>
                  <dt className="text-muted">Price</dt><dd className="num text-right font-semibold text-ink">{formatINR(l.property.pricePerSqFt)}/ft²</dd>
                </dl>
                {showLinks && (
                  <Link to={`/localities/${l.slug}`} className="mt-3 block rounded-lg bg-forest px-3 py-2 text-center text-xs font-semibold !text-white hover:bg-forest-deep">
                    Open details
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <span className="pointer-events-none absolute right-3 top-3 z-[400] rounded-md bg-white/95 px-2 py-1 text-[11px] font-medium text-muted shadow-card">
        Approximate locations
      </span>
    </div>
  );
}

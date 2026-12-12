import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { aqiCategory, scoreTone, TONE } from '../../utils/scoring';
import { formatINR } from '../../utils/format';

// Custom div-icon markers (avoids Leaflet's default image paths breaking under Vite).
function markerIcon(score, active) {
  const color = TONE[scoreTone(score)].hex;
  const size = active ? 40 : 34;
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgba(11,31,58,.35);display:flex;align-items:center;justify-content:center;color:#fff;font:700 12px Inter,sans-serif">${score}</div>`,
  });
}

function FitBounds({ points }) {
  const map = useMap();
  // Re-fit only when the set of coordinates actually changes, not on every render.
  const key = JSON.stringify(points);
  useEffect(() => {
    const pts = JSON.parse(key);
    if (pts.length > 1) map.fitBounds(pts, { padding: [40, 40] });
    else if (pts.length === 1) map.setView(pts[0], 13);
  }, [map, key]);
  return null;
}

/**
 * Leaflet map of one or many localities (OpenStreetMap tiles, no API key).
 * `focusId` highlights and opens a single locality.
 */
export default function LocalityMap({ localities, focusId, height = 420, showLinks = true }) {
  const points = localities.map((l) => [l.latitude, l.longitude]);
  const center = points[0] || [12.9716, 77.5946];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200" style={{ height }}>
      <MapContainer center={center} zoom={12} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        {localities.map((l) => (
          <Marker key={l._id} position={[l.latitude, l.longitude]} icon={markerIcon(l.scores.overall, String(l._id) === String(focusId))}>
            <Popup>
              <div className="min-w-[180px]">
                <p className="text-sm font-bold text-navy-900">{l.name}</p>
                <p className="mb-2 text-xs text-slate-500">{l.city} · approximate location</p>
                <ul className="space-y-0.5 text-xs text-slate-600">
                  <li>Overall score: <b>{l.scores.overall}/100</b></li>
                  <li>AQI: <b>{l.airQuality.aqi}</b> ({aqiCategory(l.airQuality.aqi)})</li>
                  <li>Safety: <b>{l.safety.score}/100</b></li>
                  <li>Price: <b>{formatINR(l.property.pricePerSqFt)}</b>/sq. ft.</li>
                </ul>
                {showLinks && (
                  <Link to={`/localities/${l.slug}`} className="mt-2 inline-block text-xs font-semibold text-teal-700 hover:underline">
                    Open details →
                  </Link>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <span className="pointer-events-none absolute right-3 top-3 z-[400] rounded-md bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-600 shadow">
        Approximate coordinates for demonstration
      </span>
    </div>
  );
}

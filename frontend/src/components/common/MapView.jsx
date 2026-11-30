import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { formatINR } from '../../data/indianCities';

// Fix default Leaflet marker icon in Vite bundles
const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function Recenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center?.lat && center?.lng) {
      map.setView([center.lat, center.lng], map.getZoom());
    }
  }, [center?.lat, center?.lng, map]);
  return null;
}

function LocationClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick?.({ lat: Number(e.latlng.lat.toFixed(5)), lng: Number(e.latlng.lng.toFixed(5)) });
    },
  });
  return null;
}

export function MapView({
  properties = [],
  center = { lat: 12.9716, lng: 77.5946 },
  zoom = 12,
  heightClass = 'h-[420px]',
  pickerMode = false,
  selectedCoords = null,
  onPickCoords = null,
}) {
  const effectiveCenter = selectedCoords?.lat
    ? selectedCoords
    : properties[0]?.coordinates?.lat
    ? properties[0].coordinates
    : center;

  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 ${heightClass}`}>
      <MapContainer
        center={[effectiveCenter.lat, effectiveCenter.lng]}
        zoom={zoom}
        className="h-full w-full"
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter center={effectiveCenter} />

        {pickerMode && <LocationClickHandler onPick={onPickCoords} />}

        {pickerMode && selectedCoords?.lat && (
          <Marker position={[selectedCoords.lat, selectedCoords.lng]} icon={markerIcon}>
            <Popup>Selected flat location ({selectedCoords.lat}, {selectedCoords.lng})</Popup>
          </Marker>
        )}

        {!pickerMode &&
          properties
            .filter((p) => p.coordinates?.lat && p.coordinates?.lng)
            .map((p) => (
              <Marker
                key={p._id}
                position={[p.coordinates.lat, p.coordinates.lng]}
                icon={markerIcon}
              >
                <Popup>
                  <div className="min-w-[180px] space-y-1">
                    <p className="text-xs font-semibold text-brand-600">
                      {formatINR(p.monthlyRent)}/mo • {p.propertyType}
                    </p>
                    <p className="text-sm font-bold text-slate-900">{p.title}</p>
                    <p className="text-xs text-slate-600">
                      {p.locality}, {p.city}
                    </p>
                    <Link
                      to={`/flats/${p._id}`}
                      className="mt-1 inline-block text-xs font-semibold text-brand-600 underline"
                    >
                      View flat details →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
      </MapContainer>
    </div>
  );
}

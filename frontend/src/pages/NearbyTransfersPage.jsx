import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, LocateFixed, Loader2 } from 'lucide-react';
import { propertyApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { INDIAN_CITIES } from '../data/indianCities';
import { CompactTransferCard } from '../components/flats/CompactTransferCard';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { Modal } from '../components/common/Modal';

export function NearbyTransfersPage() {
  const { user } = useAuth();
  const { coords, detectedLocation, gpsState, refreshLocation } = useLocationContext();

  const [city, setCity] = useState(
    detectedLocation?.city || user?.city || 'Bengaluru'
  );
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const loadNearby = useCallback(async () => {
    setLoading(true);
    try {
      const params = { category: 'room_transfer', limit: 20 };
      if (city && city !== 'All') params.city = city;
      if (coords?.lat != null && coords?.lng != null) {
        params.viewerLat = coords.lat;
        params.viewerLng = coords.lng;
      }
      const { data } = await propertyApi.list(params);
      let list = data.properties || [];
      // Fallback to all cities if selected city currently has 0 transfers
      if (list.length === 0 && city !== 'All') {
        const fallbackRes = await propertyApi.list({ category: 'room_transfer', limit: 20 });
        list = fallbackRes.data.properties || [];
      }
      setTransfers(list);
    } catch {
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  }, [city, coords?.lat, coords?.lng]);

  useEffect(() => {
    loadNearby();
  }, [loadNearby]);

  const handleUseGps = async () => {
    const res = await refreshLocation();
    if (res.ok && res.location?.city) {
      setCity(res.location.city);
      setCityModalOpen(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pb-6 pt-3">
      <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Nearby Room Transfers
      </h1>

      {/* Location + Change Bar */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
          <MapPin className="h-4 w-4 shrink-0 text-[#13A161]" />
          <span className="truncate">{city}</span>
        </div>
        <button
          type="button"
          onClick={() => setCityModalOpen(true)}
          className="shrink-0 rounded-full border border-[#137AE5]/40 bg-white px-4 py-1 text-xs font-bold text-[#137AE5] transition hover:bg-[#EBF4FE] dark:bg-slate-900"
        >
          Change
        </button>
      </div>

      {/* Compact Listing Stack */}
      <div className="mt-4 space-y-3">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : transfers.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              No transfers nearby yet
            </p>
            <Link
              to="/room-transfer?post=1"
              className="mt-3 inline-block rounded-full bg-[#137AE5] px-5 py-2 text-xs font-bold text-white"
            >
              Post Room Transfer
            </Link>
          </div>
        ) : (
          transfers.map((item) => (
            <CompactTransferCard key={item._id} property={item} variant="arrow" />
          ))
        )}
      </div>

      {/* Change City / GPS Modal */}
      <Modal
        open={cityModalOpen}
        onClose={() => setCityModalOpen(false)}
        title="Select City"
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsState === 'loading'}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EBF4FE] py-2.5 text-xs font-bold text-[#137AE5]"
          >
            {gpsState === 'loading' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LocateFixed className="h-4 w-4" />
            )}
            Use Current Location (GPS)
          </button>

          <div className="grid grid-cols-2 gap-2">
            {['All', ...INDIAN_CITIES.slice(0, 9)].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCity(c);
                  setCityModalOpen(false);
                }}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  city === c
                    ? 'border-[#137AE5] bg-[#EBF4FE] text-[#137AE5]'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {c === 'All' ? 'All Cities' : c}
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

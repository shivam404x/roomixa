import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { userApi } from '../services/api';
import { detectBrowserLocation } from '../utils/geolocation';

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const { user, setUser } = useAuth();
  const [coords, setCoords] = useState(null);
  const [locationAccuracy, setLocationAccuracy] = useState(null);
  const [detectedLocation, setDetectedLocation] = useState(null);
  const [gpsState, setGpsState] = useState('idle'); // idle | loading | granted | denied | unavailable
  const [gpsError, setGpsError] = useState('');
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [radiusKm, setRadiusKm] = useState(5);

  const syncedKeyRef = useRef('');
  const initiatedRef = useRef(false);

  const syncToBackend = useCallback(
    async (res, activeUser) => {
      if (!activeUser?._id || !res?.ok) return;
      const key = `${activeUser._id}:${res.latitude}:${res.longitude}`;
      if (syncedKeyRef.current === key) return;
      syncedKeyRef.current = key;
      try {
        const { data } = await userApi.updateGpsLocation({
          latitude: res.latitude,
          longitude: res.longitude,
          locationAccuracy: res.locationAccuracy,
          ...(res.location?.city && !activeUser.city ? { city: res.location.city } : {}),
          ...(res.location?.state && !activeUser.state ? { state: res.location.state } : {}),
          ...(res.location?.sector && !activeUser.sector
            ? { sector: res.location.sector, locality: res.location.sector }
            : {}),
        });
        if (data?.user) {
          setUser((prev) => (prev ? { ...prev, ...data.user } : data.user));
        }
      } catch {
        // Non-fatal: session coords still work via viewerLat/viewerLng query params
      }
    },
    [setUser]
  );

  const refreshLocation = useCallback(
    async ({ silent = false } = {}) => {
      setGpsState('loading');
      if (!silent) setGpsError('');
      const res = await detectBrowserLocation();

      if (res.ok) {
        const nextCoords = { lat: res.latitude, lng: res.longitude };
        setCoords(nextCoords);
        setLocationAccuracy(res.locationAccuracy ?? null);
        setDetectedLocation(res.location || null);
        setLastUpdatedAt(res.lastLocationUpdatedAt || new Date().toISOString());
        setGpsState('granted');
        setGpsError('');
        await syncToBackend(res, user);
        return { ok: true, coords: nextCoords, location: res.location };
      }

      if (res.denied) {
        setGpsState('denied');
      } else {
        setGpsState('unavailable');
      }
      setGpsError(res.error || 'Location unavailable. Using manual city/locality filters.');
      return { ok: false, error: res.error, denied: Boolean(res.denied) };
    },
    [syncToBackend, user]
  );

  // Automatic location detection on first app mount
  useEffect(() => {
    if (initiatedRef.current) return;
    initiatedRef.current = true;
    refreshLocation({ silent: true });
  }, [refreshLocation]);

  // If browser GPS finishes before login, sync coordinates once user logs in
  useEffect(() => {
    if (user?._id && coords?.lat != null && coords?.lng != null) {
      syncToBackend(
        {
          ok: true,
          latitude: coords.lat,
          longitude: coords.lng,
          locationAccuracy,
          location: detectedLocation,
        },
        user
      );
    }
  }, [user, coords, locationAccuracy, detectedLocation, syncToBackend]);

  const effectiveCoords = useMemo(() => {
    if (coords?.lat != null && coords?.lng != null) return coords;
    if (user?.latitude != null && user?.longitude != null) {
      return { lat: Number(user.latitude), lng: Number(user.longitude) };
    }
    return null;
  }, [coords, user?.latitude, user?.longitude]);

  const poorAccuracy = Boolean(locationAccuracy != null && locationAccuracy > 1000);

  const value = useMemo(
    () => ({
      coords: effectiveCoords,
      browserCoords: coords,
      hasCoords: Boolean(effectiveCoords?.lat != null && effectiveCoords?.lng != null),
      locationAccuracy,
      poorAccuracy,
      detectedLocation,
      gpsState,
      gpsError,
      lastUpdatedAt,
      radiusKm,
      setRadiusKm,
      refreshLocation,
    }),
    [
      effectiveCoords,
      coords,
      locationAccuracy,
      poorAccuracy,
      detectedLocation,
      gpsState,
      gpsError,
      lastUpdatedAt,
      radiusKm,
      refreshLocation,
    ]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext must be used inside LocationProvider');
  }
  return ctx;
}

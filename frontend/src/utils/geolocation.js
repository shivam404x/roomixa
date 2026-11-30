import { INDIAN_CITIES } from '../data/indianCities';

const REVERSE_CACHE_KEY = 'roomixa_rev_geo_cache_v1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const memoryGeoCache = new Map();

function readReverseGeoCache(cacheKey) {
  const mem = memoryGeoCache.get(cacheKey);
  if (mem && Date.now() - mem.savedAt < CACHE_TTL_MS) return mem.location;
  try {
    const raw = window.localStorage?.getItem(REVERSE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const entry = parsed?.[cacheKey];
    if (entry && Date.now() - entry.savedAt < CACHE_TTL_MS && entry.location) {
      memoryGeoCache.set(cacheKey, entry);
      return entry.location;
    }
  } catch {
    // Ignore storage errors in private browsing modes
  }
  return null;
}

function writeReverseGeoCache(cacheKey, location) {
  const entry = { savedAt: Date.now(), location };
  memoryGeoCache.set(cacheKey, entry);
  try {
    const raw = window.localStorage?.getItem(REVERSE_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const pruned = Object.fromEntries(
      Object.entries(parsed)
        .filter(([, val]) => val && Date.now() - val.savedAt < CACHE_TTL_MS)
        .slice(-15)
    );
    pruned[cacheKey] = entry;
    window.localStorage?.setItem(REVERSE_CACHE_KEY, JSON.stringify(pruned));
  } catch {
    // Ignore storage quota errors
  }
}

function mapToKnownCity(rawCity = '', rawState = '') {
  const cleanRaw = rawCity.trim();
  const exact = INDIAN_CITIES.find((c) => c.name.toLowerCase() === cleanRaw.toLowerCase());
  if (exact) return exact.name;

  const txt = `${cleanRaw} ${rawState}`.toLowerCase();
  if (txt.includes('bengaluru') || txt.includes('bangalore')) return 'Bengaluru';
  if (txt.includes('gurgaon') || txt.includes('gurugram')) return 'Gurugram';
  if (txt.includes('greater noida')) return 'Greater Noida';
  if (txt.includes('noida')) return 'Noida';
  if (txt.includes('ghaziabad')) return 'Ghaziabad';
  if (txt.includes('faridabad')) return 'Faridabad';
  if (txt.includes('new delhi') || txt.includes('delhi')) return 'New Delhi';
  if (txt.includes('navi mumbai')) return 'Navi Mumbai';
  if (txt.includes('thane')) return 'Thane';
  if (txt.includes('mumbai')) return 'Mumbai';
  if (txt.includes('pune') || txt.includes('pimpri')) return 'Pune';
  if (txt.includes('hyderabad') || txt.includes('secunderabad')) return 'Hyderabad';
  if (txt.includes('chennai')) return 'Chennai';
  if (txt.includes('kolkata')) return 'Kolkata';
  if (txt.includes('mohali')) return 'Mohali';
  if (txt.includes('chandigarh')) return 'Chandigarh';
  if (txt.includes('trivandrum') || txt.includes('thiruvananthapuram')) return 'Thiruvananthapuram';
  if (txt.includes('cochin') || txt.includes('kochi')) return 'Kochi';
  if (txt.includes('allahabad') || txt.includes('prayagraj')) return 'Prayagraj';
  if (txt.includes('banaras') || txt.includes('varanasi')) return 'Varanasi';
  if (txt.includes('mangalore') || txt.includes('mangaluru')) return 'Mangaluru';
  if (txt.includes('mysore') || txt.includes('mysuru')) return 'Mysuru';
  if (txt.includes('vizag') || txt.includes('visakhapatnam')) return 'Visakhapatnam';

  return cleanRaw;
}

/**
 * Uses the browser Geolocation API only (never IP geolocation).
 * Handles permission denied, timeout, and unavailable errors gracefully.
 * Returns { ok, latitude, longitude, locationAccuracy, lastLocationUpdatedAt, location, error }.
 */
export async function detectBrowserLocation() {
  if (typeof window === 'undefined' || !('geolocation' in navigator)) {
    return {
      ok: false,
      error: 'Geolocation is not supported by your browser. Please select your location manually.',
    };
  }

  if (!window.isSecureContext) {
    return {
      ok: false,
      error: 'Browser GPS requires HTTPS or localhost. Please select your location manually.',
    };
  }

  if (navigator.permissions?.query) {
    try {
      const perm = await navigator.permissions.query({ name: 'geolocation' });
      if (perm.state === 'denied') {
        return {
          ok: false,
          denied: true,
          error: 'Enable location in browser settings to see distance. Manual filters still work.',
        };
      }
    } catch {
      // ignore unsupported permissions query
    }
  }

  const getPosition = (options) =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });

  let pos;
  try {
    pos = await getPosition({
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 60000,
    });
  } catch (err) {
    if (err?.code === 1) {
      return {
        ok: false,
        denied: true,
        error: 'Location permission denied. Enable location to see distance — manual filters still work.',
      };
    }

    // Retry once with standard browser geolocation accuracy if high-accuracy GPS timed out or was unavailable
    try {
      pos = await getPosition({
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 120000,
      });
    } catch (retryErr) {
      if (retryErr?.code === 1) {
        return {
          ok: false,
          denied: true,
          error: 'Location permission denied. Enable location to see distance.',
        };
      }
      if (retryErr?.code === 2) {
        return {
          ok: false,
          error: 'Device GPS location is unavailable right now. Please select your location manually.',
        };
      }
      if (retryErr?.code === 3) {
        return {
          ok: false,
          error: 'Location request timed out. Please try again or select your location manually.',
        };
      }
      return {
        ok: false,
        error: 'Unable to fetch GPS location. Please select your location manually.',
      };
    }
  }

  const latitude = Number(pos.coords.latitude.toFixed(6));
  const longitude = Number(pos.coords.longitude.toFixed(6));
  const locationAccuracy = Number.isFinite(pos.coords.accuracy)
    ? Math.round(pos.coords.accuracy)
    : null;
  const poorAccuracy = Boolean(locationAccuracy != null && locationAccuracy > 1000);
  const lastLocationUpdatedAt = new Date().toISOString();
  const cacheKey = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;

  const cachedLocation = readReverseGeoCache(cacheKey);
  if (cachedLocation) {
    return {
      ok: true,
      latitude,
      longitude,
      locationAccuracy,
      poorAccuracy,
      lastLocationUpdatedAt,
      coords: { lat: latitude, lng: longitude },
      location: cachedLocation,
    };
  }

  // Optional reverse geocoding via OpenStreetMap Nominatim (5s timeout)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`,
      {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }
    );
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const rawCity = addr.city || addr.town || addr.state_district || addr.county || '';
      const rawState = addr.state || '';
      const mappedCity = mapToKnownCity(rawCity, rawState);
      const cityEntry = INDIAN_CITIES.find((c) => c.name === mappedCity);
      const rawLocality = addr.suburb || addr.neighbourhood || addr.quarter || addr.road || '';
      const resolvedLocation = {
        country: addr.country || 'India',
        state: rawState || cityEntry?.state || '',
        city: mappedCity || rawCity,
        sector: rawLocality,
        locality: rawLocality,
      };
      writeReverseGeoCache(cacheKey, resolvedLocation);

      return {
        ok: true,
        latitude,
        longitude,
        locationAccuracy,
        poorAccuracy,
        lastLocationUpdatedAt,
        coords: { lat: latitude, lng: longitude },
        location: resolvedLocation,
      };
    }
  } catch {
    // Reverse geocode failed/timed out — still return real GPS coordinates
  }

  return {
    ok: true,
    latitude,
    longitude,
    locationAccuracy,
    poorAccuracy,
    lastLocationUpdatedAt,
    coords: { lat: latitude, lng: longitude },
    location: null,
  };
}

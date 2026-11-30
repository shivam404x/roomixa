/**
 * Calculates the straight-line great-circle distance (in km) between two
 * WGS84 coordinates using the Haversine formula.
 * Returns null if either coordinate pair is missing or invalid.
 */
export function isValidCoordPair(lat, lng) {
  if (lat === null || lat === undefined || lng === null || lng === undefined) return false;
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) return false;
  if (nLat < -90 || nLat > 90 || nLng < -180 || nLng > 180) return false;
  if (nLat === 0 && nLng === 0) return false;
  return true;
}

export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  if (!isValidCoordPair(lat1, lng1) || !isValidCoordPair(lat2, lng2)) {
    return null;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(Number(lat2) - Number(lat1));
  const dLng = toRad(Number(lng2) - Number(lng1));

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(Number(lat1))) *
      Math.cos(toRad(Number(lat2))) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export function buildRoommateDistance(viewer, candidate) {
  const viewerHasGps = isValidCoordPair(viewer?.latitude, viewer?.longitude);
  if (!viewerHasGps) {
    return {
      status: 'viewer_location_missing',
      distanceKm: null,
      label: 'Enable location to see distance',
    };
  }

  const candHasGps = isValidCoordPair(candidate?.latitude, candidate?.longitude);
  if (!candHasGps) {
    return {
      status: 'target_location_missing',
      distanceKm: null,
      label: 'Distance unavailable',
    };
  }

  const km = haversineDistanceKm(
    viewer.latitude,
    viewer.longitude,
    candidate.latitude,
    candidate.longitude
  );

  return {
    status: 'ok',
    distanceKm: km,
    label: `${km.toFixed(1)} km away`,
  };
}

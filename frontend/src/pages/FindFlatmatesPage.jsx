import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Users,
  X,
  GraduationCap,
  LocateFixed,
  Loader2,
  Building,
  AlertCircle,
} from 'lucide-react';
import { matchApi } from '../services/api';
import { INDIAN_CITIES, POPULAR_COLLEGES, getLocalitiesForCity } from '../data/indianCities';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { FlatmateCard } from '../components/flatmates/FlatmateCard';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { EmptyState } from '../components/common/EmptyState';
import { CityCombobox } from '../components/common/CityCombobox';
import { SavedSearchPanel } from '../components/common/SavedSearchPanel';
import { useDebounce } from '../hooks/useDebounce';

const SOCIETY_SCOPES = [
  { key: 'all', label: 'All Roommates' },
  { key: 'same_society_same_block', label: 'Same Society + Same Block' },
  { key: 'same_society', label: 'Same Society (All Blocks)' },
  { key: 'same_society_diff_block', label: 'Same Society • Diff Block' },
  { key: 'nearby_societies', label: 'Nearby Societies' },
  { key: 'same_sector', label: 'Same Sector' },
  { key: 'nearby_sectors', label: 'Nearby Sectors' },
];

export function FindFlatmatesPage() {
  const { user } = useAuth();
  const { coords, gpsState, gpsError, poorAccuracy, locationAccuracy, detectedLocation, refreshLocation } =
    useLocationContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(true);
  const [loading, setLoading] = useState(true);
  const [flatmates, setFlatmates] = useState([]);
  const [total, setTotal] = useState(0);
  const [societies, setSocieties] = useState([]);
  const [manualGpsBanner, setManualGpsBanner] = useState(null);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    college: searchParams.get('college') || '',
    company: searchParams.get('company') || '',
    profession: searchParams.get('profession') || 'Any',
    userIntent: searchParams.get('userIntent') || 'Any',
    city: searchParams.get('city') || 'All',
    sector: searchParams.get('sector') || '',
    societyName: searchParams.get('societyName') || '',
    block: searchParams.get('block') || '',
    societyScope: searchParams.get('societyScope') || 'all',
    radiusKm: searchParams.get('radiusKm') || '',
    budgetMin: '',
    budgetMax: '',
    gender: 'Any',
    roomSharingPreference: 'Any',
    foodPreference: 'Any',
    smoking: 'Any',
    drinking: 'Any',
    sleepSchedule: 'Any',
    cleanliness: 'Any',
    verifiedOnly: false,
    sort: 'society_priority',
  });

  useEffect(() => {
    matchApi
      .locations({ city: filters.city, sector: filters.sector })
      .then((res) => setSocieties(res.data.societies || []))
      .catch(() => setSocieties([]));
  }, [filters.city, filters.sector]);

  const fetchFlatmates = useCallback(async (activeFilters, activeCoords) => {
    setLoading(true);
    try {
      const params = { ...activeFilters };
      if (activeCoords?.lat != null && activeCoords?.lng != null) {
        params.viewerLat = activeCoords.lat;
        params.viewerLng = activeCoords.lng;
      }
      Object.keys(params).forEach((k) => {
        if (
          params[k] === '' ||
          params[k] === 'All' ||
          params[k] === 'Any' ||
          params[k] === false
        ) {
          delete params[k];
        }
      });
      const { data } = await matchApi.discover(params);
      setFlatmates(data.flatmates || []);
      setTotal(data.total || 0);
    } catch {
      setFlatmates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedFilters = useDebounce(filters, 260);

  useEffect(() => {
    fetchFlatmates(debouncedFilters, coords);
  }, [debouncedFilters, coords, fetchFlatmates]);

  const updateFilter = (key, val) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: val };
      if (key === 'city') {
        next.sector = '';
        next.societyName = '';
        next.block = '';
        if (val !== 'All') setSearchParams({ city: val });
        else setSearchParams({});
      }
      return next;
    });
  };

  const handleUseGps = async () => {
    setManualGpsBanner(null);
    const res = await refreshLocation();

    if (!res.ok) {
      setManualGpsBanner({ type: 'warning', text: res.error });
      return;
    }

    if (res.location?.city) {
      setFilters((prev) => ({
        ...prev,
        city: res.location.city || prev.city,
        sector: res.location.sector || prev.sector,
      }));
      setManualGpsBanner({
        type: 'success',
        text: `GPS updated${locationAccuracy ? ` (±${Math.round(locationAccuracy)}m)` : ''}: ${
          res.location.sector ? `${res.location.sector}, ` : ''
        }${res.location.city}. Showing real straight-line distances.`,
      });
    } else {
      setManualGpsBanner({
        type: 'success',
        text: `GPS coordinates updated (${res.coords.lat}, ${res.coords.lng}). Showing real distances.`,
      });
    }
  };

  const resetFilters = () => {
    setFilters({
      q: '',
      college: '',
      company: '',
      profession: 'Any',
      userIntent: 'Any',
      city: 'All',
      sector: '',
      societyName: '',
      block: '',
      societyScope: 'all',
      radiusKm: '',
      budgetMin: '',
      budgetMax: '',
      gender: 'Any',
      roomSharingPreference: 'Any',
      foodPreference: 'Any',
      smoking: 'Any',
      drinking: 'Any',
      sleepSchedule: 'Any',
      cleanliness: 'Any',
      verifiedOnly: false,
      sort: 'society_priority',
    });
    setManualGpsBanner(null);
    setSearchParams({});
  };

  const detectingGps = gpsState === 'loading';
  const gpsMessage =
    manualGpsBanner ||
    (gpsState === 'denied' && gpsError
      ? { type: 'warning', text: gpsError }
      : gpsState === 'granted' && poorAccuracy
      ? {
          type: 'warning',
          text: `Low GPS precision (±${Math.max(1, Math.round((locationAccuracy || 1500) / 1000))} km). Select your city or sector manually if needed.`,
        }
      : detectedLocation?.city && coords
      ? {
          type: 'success',
          text: `Live GPS: ${detectedLocation.sector ? `${detectedLocation.sector}, ` : ''}${detectedLocation.city} • Real distances active`,
        }
      : null);

  const localities = filters.city !== 'All' ? getLocalitiesForCity(filters.city) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
            <GraduationCap className="h-3.5 w-3.5" /> Society &amp; Lifestyle Roommate Matching
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            Find Compatible Roommates
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Showing {total} roommates • Prioritized by Same Society &amp; Block, Same Sector, and Nearby Sectors
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseGps}
            disabled={detectingGps}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {detectingGps ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LocateFixed className="h-3.5 w-3.5 text-brand-600" />
            )}
            {detectingGps ? 'Detecting...' : coords ? 'Refresh GPS' : 'Use GPS (Optional)'}
          </button>

          <select
            value={filters.radiusKm}
            onChange={(e) => updateFilter('radiusKm', e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            title="Filter by GPS radius"
          >
            <option value="">Any Distance</option>
            <option value="1">Within 1 km</option>
            <option value="3">Within 3 km</option>
            <option value="5">Within 5 km</option>
            <option value="10">Within 10 km</option>
            <option value="20">Within 20 km</option>
          </select>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="society_priority">Priority: Society → Block → Sector</option>
            <option value="compatibility">Sort: Best Compatibility %</option>
            <option value="budget_asc">Budget: Low to High</option>
            <option value="budget_desc">Budget: High to Low</option>
          </select>

          <button
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {gpsMessage && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium ${
            gpsMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
              : 'bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{gpsMessage.text}</span>
        </div>
      )}

      {/* Society-Based Priority Scope Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
          <Building className="h-3.5 w-3.5 text-brand-600" /> Society Scope:
        </span>
        {SOCIETY_SCOPES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => updateFilter('societyScope', s.key)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              filters.societyScope === s.key
                ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {filters.societyScope !== 'all' &&
        !filters.societyName &&
        !user?.societyName &&
        !filters.sector &&
        !user?.sector && (
          <p className="mt-2 text-xs font-medium text-brand-700 dark:text-brand-300">
            Tip: Select a Society, Block, or Sector below (or in your profile) to filter roommates
            by exact society &amp; block.
          </p>
        )}

      {/* Filters Panel */}
      {showFilters && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          {/* Row 1: Manual Location & Society Filters */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <CityCombobox
              allowAll
              value={filters.city}
              onChange={(cityName) => updateFilter('city', cityName)}
              placeholder="All Indian Cities"
              inputClassName="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm font-medium focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />

            <div>
              <input
                list="discover-sectors"
                value={filters.sector}
                onChange={(e) => updateFilter('sector', e.target.value)}
                placeholder="Sector / Locality (e.g. HSR Layout)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <datalist id="discover-sectors">
                {localities.map((l) => (
                  <option key={l} value={l} />
                ))}
              </datalist>
            </div>

            <div>
              <input
                list="discover-societies"
                value={filters.societyName}
                onChange={(e) => updateFilter('societyName', e.target.value)}
                placeholder="Society / Apartment"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <datalist id="discover-societies">
                {societies.map((s) => (
                  <option key={s.societyKey} value={s.societyName} />
                ))}
              </datalist>
            </div>

            <input
              value={filters.block}
              onChange={(e) => updateFilter('block', e.target.value)}
              placeholder="Block (e.g. Block B)"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />

            <div>
              <input
                list="roommate-colleges"
                value={filters.college}
                onChange={(e) => updateFilter('college', e.target.value)}
                placeholder="College / University"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <datalist id="roommate-colleges">
                {POPULAR_COLLEGES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <input
              value={filters.company}
              onChange={(e) => updateFilter('company', e.target.value)}
              placeholder="Company (e.g. TCS, Infosys)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          {/* Row 2: Lifestyle, Sharing, Budget & Search */}
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={filters.q}
                onChange={(e) => updateFilter('q', e.target.value)}
                placeholder="Search name, hobby, bio..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-sm focus:border-brand-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <input
              type="number"
              value={filters.budgetMin}
              onChange={(e) => updateFilter('budgetMin', e.target.value)}
              placeholder="Min ₹"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              value={filters.budgetMax}
              onChange={(e) => updateFilter('budgetMax', e.target.value)}
              placeholder="Max ₹"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={filters.roomSharingPreference}
              onChange={(e) => updateFilter('roomSharingPreference', e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Any">Sharing: Any</option>
              <option value="Single Room">Single Room</option>
              <option value="Double Sharing">Double Sharing</option>
              <option value="Triple Sharing">Triple Sharing</option>
            </select>
            <select
              value={filters.gender}
              onChange={(e) => updateFilter('gender', e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Any">Gender: Any</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-Binary">Non-Binary</option>
            </select>
            <select
              value={filters.foodPreference}
              onChange={(e) => updateFilter('foodPreference', e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Any">Food: Any</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
              <option value="Eggetarian">Eggetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Jain">Jain</option>
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={filters.profession}
                onChange={(e) => updateFilter('profession', e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Any">Profession: Any</option>
                <option value="Student">Student</option>
                <option value="Working Professional">Working Professional</option>
                <option value="Freelancer">Freelancer</option>
                <option value="Other">Other</option>
              </select>
              <select
                value={filters.userIntent}
                onChange={(e) => updateFilter('userIntent', e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Any">Intent: Any</option>
                <option value="need_roommate">I need a Roommate</option>
                <option value="need_room">I need a Room</option>
                <option value="leaving_room">I am Leaving My Room</option>
              </select>
              <select
                value={filters.sleepSchedule}
                onChange={(e) => updateFilter('sleepSchedule', e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Any">Sleep: Any</option>
                <option value="Early Bird">Early Bird</option>
                <option value="Night Owl">Night Owl</option>
                <option value="Flexible">Flexible</option>
              </select>
              <select
                value={filters.smoking}
                onChange={(e) => updateFilter('smoking', e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Any">Smoking: Any</option>
                <option value="Never">Non-Smoker</option>
                <option value="Occasionally">Occasionally</option>
              </select>
              <select
                value={filters.drinking}
                onChange={(e) => updateFilter('drinking', e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Any">Drinking: Any</option>
                <option value="Never">Non-Drinker</option>
                <option value="Socially">Socially</option>
                <option value="Occasionally">Occasionally</option>
              </select>
              <select
                value={filters.cleanliness}
                onChange={(e) => updateFilter('cleanliness', e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Any">Cleanliness: Any</option>
                <option value="Neat Freak">Neat Freak</option>
                <option value="Moderately Tidy">Moderately Tidy</option>
                <option value="Relaxed">Relaxed</option>
              </select>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={filters.verifiedOnly}
                  onChange={(e) => updateFilter('verifiedOnly', e.target.checked)}
                  className="h-4 w-4 rounded accent-brand-600"
                />
                Verified profiles only
              </label>
            </div>

            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-600"
            >
              <X className="h-3.5 w-3.5" /> Reset all filters
            </button>
          </div>
        </div>
      )}

      <SavedSearchPanel
        targetType="roommate"
        currentFilters={filters}
        onApplySearch={(s) =>
          setFilters((prev) => ({
            ...prev,
            city: s.city || 'All',
            sector: s.sector || '',
            societyName: s.societyName || '',
            block: s.block || '',
            profession: s.profession || 'Any',
            budgetMin: s.budgetMin || '',
            budgetMax: s.budgetMax || '',
            roomSharingPreference: s.roomSharingPreference || 'Any',
            gender: s.preferredGender || 'Any',
          }))
        }
      />

      {/* Results Grid */}
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : flatmates.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No roommates match these society/location filters"
            description="Try expanding your scope to Same Sector or Nearby Sectors, or clearing block filters."
            action={
              <button
                onClick={resetFilters}
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Show All Roommates
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {flatmates.map((f) => (
              <FlatmateCard key={f._id} profile={f} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

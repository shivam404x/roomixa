import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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
  Sparkles,
  ShieldCheck,
  ArrowRight,
  MapPin,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { matchApi, societyApi, userApi } from '../services/api';
import { INDIAN_CITIES, POPULAR_COLLEGES, getLocalitiesForCity } from '../data/indianCities';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { FlatmateCard } from '../components/flatmates/FlatmateCard';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { EmptyState } from '../components/common/EmptyState';
import { CityCombobox } from '../components/common/CityCombobox';
import { SavedSearchPanel } from '../components/common/SavedSearchPanel';
import { Modal } from '../components/common/Modal';
import { LocationSelector } from '../components/common/LocationSelector';
import { AppFiltersSheet } from '../components/common/AppFiltersSheet';
import { useDebounce } from '../hooks/useDebounce';
import { useAppMode } from '../utils/appMode';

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
  const { user, setUser, refreshMe } = useAuth();
  const { coords, gpsState, gpsError, poorAccuracy, locationAccuracy, detectedLocation, refreshLocation } =
    useLocationContext();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isApp = useAppMode();
  const [showFilters, setShowFilters] = useState(() => !isApp);
  const [appFiltersOpen, setAppFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [flatmates, setFlatmates] = useState([]);
  const [total, setTotal] = useState(0);
  const [societies, setSocieties] = useState([]);
  const [directorySocieties, setDirectorySocieties] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(true);
  const [directoryCity, setDirectoryCity] = useState(
    ['Delhi NCR', 'Gurugram'].includes(searchParams.get('city'))
      ? searchParams.get('city')
      : 'All'
  );
  const [societyQuery, setSocietyQuery] = useState('');
  const [manualGpsBanner, setManualGpsBanner] = useState(null);
  const [postNeedOpen, setPostNeedOpen] = useState(false);
  const [postingNeed, setPostingNeed] = useState(false);
  const [needForm, setNeedForm] = useState({
    userIntent: user?.userIntent || 'need_roommate',
    professionStatus: user?.professionStatus || 'Student',
    college: user?.college || '',
    company: user?.company || '',
    freelanceField: user?.freelanceField || '',
    age: user?.age || 21,
    gender: user?.gender && user.gender !== 'Prefer not to say' ? user.gender : 'Male',
    country: user?.country || 'India',
    state: user?.state || 'Delhi',
    city: user?.city || 'Delhi NCR',
    sector: user?.sector || '',
    locality: user?.locality || '',
    societyName: user?.societyName || '',
    block: user?.block || '',
    floor: user?.floor || '',
    coordinates: user?.coordinates || null,
    budgetMin: user?.budgetMin || 7000,
    budgetMax: user?.budgetMax || 16000,
    roomSharingPreference: user?.roomSharingPreference || 'Double Sharing',
    moveInTimeline: user?.moveInTimeline || 'Immediately',
    foodPreference: user?.foodPreference || 'Vegetarian',
    smoking: user?.smoking || 'Never',
    drinking: user?.drinking || 'Socially',
    sleepSchedule: user?.sleepSchedule || 'Flexible',
    cleanliness: user?.cleanliness || 'Moderately Tidy',
    bio: user?.bio || '',
  });
  const resultsSectionRef = useRef(null);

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

  useEffect(() => {
    setDirectoryLoading(true);
    const params = directoryCity === 'All' ? {} : { city: directoryCity };
    societyApi
      .list(params)
      .then((res) => setDirectorySocieties(res.data.societies || []))
      .catch(() => setDirectorySocieties([]))
      .finally(() => setDirectoryLoading(false));
  }, [directoryCity]);

  const filteredDirectorySocieties = useMemo(() => {
    const q = societyQuery.trim().toLowerCase();
    const list = q
      ? directorySocieties.filter(
          (s) =>
            s.societyName.toLowerCase().includes(q) ||
            (s.sector || '').toLowerCase().includes(q) ||
            (s.city || '').toLowerCase().includes(q)
        )
      : directorySocieties;
    return [...list].sort(
      (a, b) =>
        (b.totalNeedsCount || 0) - (a.totalNeedsCount || 0) ||
        (b.availableTransfersCount || 0) - (a.availableTransfersCount || 0) ||
        a.societyName.localeCompare(b.societyName)
    );
  }, [directorySocieties, societyQuery]);

  const selectedSocietyMeta = useMemo(
    () =>
      directorySocieties.find(
        (s) => s.societyName.toLowerCase() === (filters.societyName || '').trim().toLowerCase()
      ) ||
      societies.find(
        (s) => s.societyName.toLowerCase() === (filters.societyName || '').trim().toLowerCase()
      ),
    [directorySocieties, societies, filters.societyName]
  );

  const handleSelectSocietyCard = (soc) => {
    setFilters((prev) => ({
      ...prev,
      city: soc.city || prev.city,
      sector: '',
      societyName: soc.societyName,
      block: '',
      societyScope: 'all',
    }));
    setSearchParams({
      ...(soc.city ? { city: soc.city } : {}),
      societyName: soc.societyName,
    });
    resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openPostNeedModal = () => {
    if (!user) {
      toast.info('Sign in first to post your roommate need.');
      navigate('/login');
      return;
    }
    setNeedForm((prev) => ({
      ...prev,
      userIntent: user.userIntent || prev.userIntent,
      professionStatus: user.professionStatus || prev.professionStatus,
      college: user.college || (user.professionStatus === 'Student' ? user.organization || '' : ''),
      company:
        user.company ||
        (user.professionStatus === 'Working Professional' ? user.organization || '' : ''),
      freelanceField: user.freelanceField || '',
      age: user.age || prev.age,
      gender: user.gender && user.gender !== 'Prefer not to say' ? user.gender : prev.gender,
      country: user.country || prev.country,
      state: user.state || prev.state,
      city: user.city || (filters.city !== 'All' ? filters.city : prev.city),
      sector: user.sector || prev.sector,
      locality: user.locality || prev.locality,
      societyName: user.societyName || filters.societyName || prev.societyName,
      block: user.block || prev.block,
      floor: user.floor || prev.floor,
      budgetMin: user.budgetMin || prev.budgetMin,
      budgetMax: user.budgetMax || prev.budgetMax,
      roomSharingPreference: user.roomSharingPreference || prev.roomSharingPreference,
      moveInTimeline: user.moveInTimeline || prev.moveInTimeline,
      foodPreference: user.foodPreference || prev.foodPreference,
      smoking: user.smoking || prev.smoking,
      drinking: user.drinking || prev.drinking,
      sleepSchedule: user.sleepSchedule || prev.sleepSchedule,
      cleanliness: user.cleanliness || prev.cleanliness,
      bio: user.bio || prev.bio,
    }));
    setPostNeedOpen(true);
  };

  const handlePublishRoommateNeed = async (e) => {
    e.preventDefault();
    if (!needForm.societyName?.trim()) {
      toast.error('Please select or enter your Society / Area name.');
      return;
    }
    if (needForm.professionStatus === 'Student' && !needForm.college?.trim()) {
      toast.error('Please enter your College / University name.');
      return;
    }
    if (needForm.professionStatus === 'Working Professional' && !needForm.company?.trim()) {
      toast.error('Please enter your Company name.');
      return;
    }
    if (Number(needForm.budgetMin) > Number(needForm.budgetMax)) {
      toast.error('Minimum budget cannot exceed maximum budget.');
      return;
    }
    setPostingNeed(true);
    try {
      const derivedOrg =
        needForm.professionStatus === 'Student'
          ? needForm.college.trim()
          : needForm.professionStatus === 'Working Professional'
          ? needForm.company.trim()
          : needForm.freelanceField.trim() || 'Self-Employed';
      const { data } = await userApi.updateProfile({
        ...needForm,
        organization: derivedOrg,
        age: Number(needForm.age),
        budgetMin: Number(needForm.budgetMin),
        budgetMax: Number(needForm.budgetMax),
        onboardingCompleted: true,
      });
      setUser(data.user);
      await refreshMe();
      setPostNeedOpen(false);
      toast.success('Your roommate need is now live in your society!');
      fetchFlatmates(filters, coords);
      societyApi
        .list(directoryCity === 'All' ? {} : { city: directoryCity })
        .then((res) => setDirectorySocieties(res.data.societies || []))
        .catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish roommate need.');
    } finally {
      setPostingNeed(false);
    }
  };

  const handleDeleteMyPost = async () => {
    if (
      !window.confirm(
        'Apna roommate need post delete karna chahte hain? Aapka account aur chats safe rahengi.'
      )
    ) {
      return;
    }
    try {
      const { data } = await userApi.deleteRoommatePost();
      setUser(data.user);
      await refreshMe();
      setPostNeedOpen(false);
      toast.success('Your roommate need post has been deleted.');
      fetchFlatmates(filters, coords);
      societyApi
        .list(directoryCity === 'All' ? {} : { city: directoryCity })
        .then((res) => setDirectorySocieties(res.data.societies || []))
        .catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete roommate post.');
    }
  };

  const handleExploreAllSocieties = () => {
    setDirectoryCity('All');
    setSocietyQuery('');
    setFilters((prev) => ({
      ...prev,
      city: 'All',
      sector: '',
      societyName: '',
      block: '',
      societyScope: 'all',
      userIntent: 'Any',
    }));
    setSearchParams({});
    resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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

  useEffect(() => {
    if (searchParams.get('postNeed') === '1' && user) {
      openPostNeedModal();
    }
  }, [user?._id]);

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
    <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${isApp ? 'max-w-2xl pb-6 pt-2' : 'max-w-7xl py-8'}`}>
      {isApp ? (
        <div className="mb-4 space-y-3">
          {/* Compact App Search + Green Filters Button */}
          <div className="flex items-center gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                value={filters.q}
                onChange={(e) => updateFilter('q', e.target.value)}
                placeholder="Search roommate, society, college..."
                className="w-full bg-transparent text-sm font-medium focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setAppFiltersOpen(true)}
              aria-label="Open filters"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0D9458] text-white shadow-sm"
            >
              <SlidersHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* City + Society Quick Chips */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            {['All', 'Delhi NCR', 'Gurugram', 'Noida', 'Bengaluru'].map((c) => {
              const active = filters.city === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateFilter('city', c)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-[#0D9458] text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {c === 'All' ? 'All Cities' : c}
                </button>
              );
            })}
          </div>

          {directorySocieties.length > 0 && (
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={handleExploreAllSocieties}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  !filters.societyName
                    ? 'bg-[#E8F7EF] text-[#0D9458]'
                    : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                All Societies
              </button>
              {directorySocieties.slice(0, 12).map((soc) => {
                const isSelected =
                  filters.societyName &&
                  filters.societyName.toLowerCase() === soc.societyName.toLowerCase();
                return (
                  <button
                    key={soc.societyKey || soc.societyName}
                    type="button"
                    onClick={() => handleSelectSocietyCard(soc)}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      isSelected
                        ? 'bg-[#0D9458] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {soc.societyName}
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Post / Manage My Need Row */}
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#E8F7EF] px-3.5 py-2.5 dark:bg-emerald-950/50">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {user?.onboardingCompleted ? 'Your roommate post is live' : 'Need a roommate?'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={openPostNeedModal}
                className="inline-flex items-center gap-1 rounded-full bg-[#0D9458] px-3 py-1 text-[11px] font-bold text-white"
              >
                <PlusCircle className="h-3 w-3" />
                {user?.onboardingCompleted ? 'Edit' : 'Post Need'}
              </button>
              {user?.onboardingCompleted && (
                <button
                  type="button"
                  onClick={handleDeleteMyPost}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-rose-600 shadow-sm dark:bg-slate-900"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              )}
            </div>
          </div>

          <AppFiltersSheet
            open={appFiltersOpen}
            onClose={() => setAppFiltersOpen(false)}
            initialFilters={{ radiusKm: filters.radiusKm, maxRent: filters.budgetMax }}
            onReset={resetFilters}
            onApply={(applied) =>
              setFilters((prev) => ({
                ...prev,
                radiusKm: applied.radiusKm ?? prev.radiusKm,
                budgetMax: applied.maxRent ?? '',
              }))
            }
          />
        </div>
      ) : (
        <>
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          {!isApp && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              <GraduationCap className="h-3.5 w-3.5" /> Society &amp; Lifestyle Roommate Matching
            </span>
          )}
          <h1 className={`${isApp ? 'text-xl' : 'mt-2 text-3xl'} font-extrabold text-slate-900 dark:text-white`}>
            {isApp ? `Roommates (${total})` : 'Find Compatible Roommates'}
          </h1>
          {!isApp && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Showing {total} roommates • Prioritized by Same Society &amp; Block, Same Sector, and Nearby Sectors
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openPostNeedModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
          >
            <PlusCircle className="h-4 w-4" />
            {user?.onboardingCompleted ? 'Update My Roommate Post' : 'Post Roommate Need (Free)'}
          </button>

          {user?.onboardingCompleted && (
            <button
              type="button"
              onClick={handleDeleteMyPost}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              title="Delete your public roommate need post"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete My Post
            </button>
          )}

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

      {/* Dedicated My Roommate Need Section (See Own Post + Edit/Delete Below + Re-Post Anytime) */}
      {user && (
        <section className="animate-fade-up mt-5 rounded-3xl border border-brand-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                  user.onboardingCompleted
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {user.onboardingCompleted ? 'Your Post is Live' : 'No Active Need Post'}
              </span>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {user.onboardingCompleted
                  ? 'Aapka Apna Roommate Need Post (Visible to Everyone)'
                  : 'My Roommate Need Section'}
              </h2>
            </div>

            {!user.onboardingCompleted && (
              <button
                type="button"
                onClick={openPostNeedModal}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Post Roommate Need (Free)
              </button>
            )}
          </div>

          {user.onboardingCompleted ? (
            <div className="mt-4 space-y-3">
              <FlatmateCard
                profile={user}
                onEditPost={openPostNeedModal}
                onDeletePost={handleDeleteMyPost}
              />
              {/* Dedicated Edit / Delete Action Section Directly Underneath Own Post */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Apne post me koi change karna ho ya roommate mil gaya ho to yahan se Edit ya Delete karein:
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={openPostNeedModal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    <PlusCircle className="h-3.5 w-3.5" /> Edit Post
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteMyPost}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete Post
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Aapne abhi koi need post nahi ki hai (ya delete kar di hai). Jab bhi roommate chahiye ho, upar button par click karke dubara post kar sakte hain!
            </p>
          )}
        </section>
      )}

      {/* Animated Delhi & Gurugram Societies Explorer + Explore All */}
      <section className="animate-fade-up mt-6 overflow-hidden rounded-3xl border border-brand-200/80 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 p-5 shadow-soft dark:border-brand-900/60 dark:from-slate-900 dark:via-slate-900 dark:to-brand-950/60">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Delhi &amp; Gurugram Societies
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                {directorySocieties.length} societies listed
              </span>
            </div>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
              Apni Society chuno ya Explore All se sabhi societies ke log dekho
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kisi bhi choti ya badi society par click karke dekhein kis ko roommate, room, ya transfer ki need hai.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExploreAllSocieties}
            className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200 ${
              !filters.societyName && filters.city === 'All'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/25 ring-2 ring-brand-300 dark:ring-brand-700'
                : 'border border-brand-200 bg-white text-brand-700 hover:bg-brand-50 dark:border-brand-800 dark:bg-slate-900 dark:text-brand-300'
            }`}
          >
            <Users className="h-4 w-4" />
            Explore All (Sab Society ke Log)
          </button>
        </div>

        {/* City Pills + Live Society Search */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'All', label: 'All Cities' },
              { key: 'Delhi NCR', label: 'Delhi NCR / New Delhi' },
              { key: 'Gurugram', label: 'Gurugram' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setDirectoryCity(tab.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                  directoryCity === tab.key
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={societyQuery}
              onChange={(e) => setSocietyQuery(e.target.value)}
              placeholder="Search society (U Block, Dwarka, DLF, M3M...)"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-8 text-xs font-medium focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            {societyQuery && (
              <button
                type="button"
                onClick={() => setSocietyQuery('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
                aria-label="Clear society search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Interactive Society Cards */}
        <div className="mt-4 max-h-64 overflow-y-auto pr-1">
          {directoryLoading ? (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-slate-900/70"
                />
              ))}
            </div>
          ) : filteredDirectorySocieties.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/60">
              No society matched &ldquo;{societyQuery}&rdquo;. Try another keyword or switch city tab!
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDirectorySocieties.map((soc, idx) => {
                const isSelected =
                  filters.societyName &&
                  filters.societyName.toLowerCase() === soc.societyName.toLowerCase();
                return (
                  <div
                    key={soc.societyKey || soc.societyName}
                    style={{ animationDelay: `${Math.min(idx, 12) * 20}ms` }}
                    onClick={() => handleSelectSocietyCard(soc)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectSocietyCard(soc);
                      }
                    }}
                    className={`animate-pop-in group cursor-pointer rounded-2xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50/90 shadow-md ring-2 ring-brand-500/30 dark:border-brand-500 dark:bg-brand-950/60'
                        : 'border-slate-200/90 bg-white/95 hover:border-brand-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-900/90'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate text-xs font-extrabold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                          <Building className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                          <span className="truncate">{soc.societyName}</span>
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">
                            {[soc.sector, soc.city].filter(Boolean).join(' • ')}
                          </span>
                        </p>
                      </div>
                      {soc.verificationStatus === 'verified' && (
                        <ShieldCheck
                          className="h-4 w-4 shrink-0 text-emerald-600"
                          title="Verified Society"
                        />
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap gap-1">
                        {soc.lookingForRoommateCount > 0 && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            {soc.lookingForRoommateCount} need roommate
                          </span>
                        )}
                        {soc.lookingForRoomCount > 0 && (
                          <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                            {soc.lookingForRoomCount} need room
                          </span>
                        )}
                        {soc.availableTransfersCount > 0 && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            {soc.availableTransfersCount} transfer
                          </span>
                        )}
                        {!soc.lookingForRoommateCount &&
                          !soc.lookingForRoomCount &&
                          !soc.availableTransfersCount && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              {soc.availableRoommatesCount > 0
                                ? `${soc.availableRoommatesCount} member(s)`
                                : 'Click to check needs'}
                            </span>
                          )}
                      </div>

                      <Link
                        to={`/societies/${soc.societyKey || soc._id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-0.5 text-[11px] font-bold text-brand-700 hover:underline dark:text-brand-300"
                      >
                        Hub <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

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
        </>
      )}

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

      {/* Results Grid Header + Need Filter Tabs */}
      <div ref={resultsSectionRef} className="mt-8 scroll-mt-20">
        <div className="animate-slide-down mb-4 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
          <div>
            {filters.societyName ? (
              <>
                <p className="text-xs font-bold uppercase tracking-wide text-brand-600">
                  Selected Society Needs
                </p>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {filters.societyName} ({total} {total === 1 ? 'person' : 'people'})
                </h2>
              </>
            ) : (
              <>
                <p className="text-xs font-bold uppercase tracking-wide text-brand-600">
                  Explore All Societies Together
                </p>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Sabhi Societies ke Log ({total} active)
                </h2>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'Any', label: 'All Needs' },
              { key: 'need_roommate', label: 'Need Roommate' },
              { key: 'need_room', label: 'Need Room' },
              { key: 'leaving_room', label: 'Leaving / Transfer' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => updateFilter('userIntent', tab.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  filters.userIntent === tab.key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {filters.societyName && (
              <>
                {selectedSocietyMeta?.societyKey && (
                  <Link
                    to={`/societies/${selectedSocietyMeta.societyKey}`}
                    className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300"
                  >
                    Society Hub <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleExploreAllSocieties}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Explore All
                </button>
              </>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : flatmates.length === 0 ? (
          <EmptyState
            icon={Users}
            title={
              filters.societyName
                ? `Abhi ${filters.societyName} me koi active need post nahi hai`
                : 'No roommates match these society/location filters'
            }
            description={
              filters.societyName
                ? 'Explore All par click karke baaki societies ke log dekhein, ya Room Transfers check karein.'
                : 'Try expanding your scope to Same Sector or Nearby Sectors, or clearing block filters.'
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  onClick={handleExploreAllSocieties}
                  className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Explore All Societies
                </button>
                {filters.societyName && (
                  <Link
                    to={`/room-transfer?societyName=${encodeURIComponent(filters.societyName)}`}
                    className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    Check Room Transfers
                  </Link>
                )}
              </div>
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

      {/* Explicit Post Roommate Need Modal */}
      <Modal
        open={postNeedOpen}
        onClose={() => setPostNeedOpen(false)}
        title="Post Your Roommate Need (100% Free)"
        subtitle="Sirf tab post karein jab aapko roommate ya room chahiye. Baki log direct browse karke chat me apni details share kar sakte hain."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handlePublishRoommateNeed} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Your Need
              </label>
              <select
                value={needForm.userIntent}
                onChange={(e) => setNeedForm((p) => ({ ...p, userIntent: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="need_roommate">I need a Roommate</option>
                <option value="need_room">I need a Room / Flat</option>
                <option value="leaving_room">Leaving Room / Transfer</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Profession
              </label>
              <select
                value={needForm.professionStatus}
                onChange={(e) => setNeedForm((p) => ({ ...p, professionStatus: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Student">Student</option>
                <option value="Working Professional">Working Professional</option>
                <option value="Freelancer">Freelancer</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                {needForm.professionStatus === 'Student'
                  ? 'College / University'
                  : needForm.professionStatus === 'Working Professional'
                  ? 'Company Name'
                  : 'Work / Field'}
              </label>
              {needForm.professionStatus === 'Student' ? (
                <input
                  required
                  value={needForm.college}
                  onChange={(e) => setNeedForm((p) => ({ ...p, college: e.target.value }))}
                  placeholder="e.g. DU North Campus, IIT Delhi"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              ) : needForm.professionStatus === 'Working Professional' ? (
                <input
                  required
                  value={needForm.company}
                  onChange={(e) => setNeedForm((p) => ({ ...p, company: e.target.value }))}
                  placeholder="e.g. Accenture, Zomato, TCS"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              ) : (
                <input
                  value={needForm.freelanceField}
                  onChange={(e) => setNeedForm((p) => ({ ...p, freelanceField: e.target.value }))}
                  placeholder="e.g. Designer / Consultant"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              )}
            </div>
          </div>

          <LocationSelector
            requireSocietyAndBlock={false}
            showFloor
            value={{
              country: needForm.country,
              state: needForm.state,
              city: needForm.city,
              sector: needForm.sector,
              locality: needForm.locality,
              societyName: needForm.societyName,
              block: needForm.block,
              floor: needForm.floor,
              coordinates: needForm.coordinates,
            }}
            onChange={(loc) =>
              setNeedForm((p) => ({
                ...p,
                country: loc.country,
                state: loc.state,
                city: loc.city,
                sector: loc.sector,
                locality: loc.locality,
                societyName: loc.societyName,
                block: loc.block,
                floor: loc.floor,
                coordinates: loc.coordinates,
              }))
            }
          />

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Min Budget (₹)
              </label>
              <input
                type="number"
                min={1000}
                required
                value={needForm.budgetMin}
                onChange={(e) => setNeedForm((p) => ({ ...p, budgetMin: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Max Budget (₹)
              </label>
              <input
                type="number"
                min={1000}
                required
                value={needForm.budgetMax}
                onChange={(e) => setNeedForm((p) => ({ ...p, budgetMax: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Sharing Pref
              </label>
              <select
                value={needForm.roomSharingPreference}
                onChange={(e) =>
                  setNeedForm((p) => ({ ...p, roomSharingPreference: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Single Room">Single Room</option>
                <option value="Double Sharing">Double Sharing</option>
                <option value="Triple Sharing">Triple Sharing</option>
                <option value="Any">Any</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Food &amp; Move-in
              </label>
              <select
                value={needForm.foodPreference}
                onChange={(e) => setNeedForm((p) => ({ ...p, foodPreference: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Eggetarian">Eggetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Jain">Jain</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Roommate Requirement Details
            </label>
            <textarea
              rows={3}
              value={needForm.bio}
              onChange={(e) => setNeedForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="e.g. 1 room vacant in 2BHK at U Block / Saket, looking for a chill clean roommate..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div>
              {user?.onboardingCompleted && (
                <button
                  type="button"
                  onClick={handleDeleteMyPost}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" /> Delete Post
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPostNeedOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={postingNeed}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {postingNeed && <Loader2 className="h-4 w-4 animate-spin" />}
                Publish Need Live
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

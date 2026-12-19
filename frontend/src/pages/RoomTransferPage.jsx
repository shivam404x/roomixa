import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRightLeft,
  ArrowRight,
  ShieldCheck,
  PlusCircle,
  Loader2,
  CheckCircle2,
  LocateFixed,
  GraduationCap,
  SlidersHorizontal,
} from 'lucide-react';
import { propertyApi, alertApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import {
  INDIAN_CITIES,
  POPULAR_COLLEGES,
  PROPERTY_TYPES,
  SHARING_TYPES,
  AMENITIES_LIST,
  getCityCoords,
  getLocalitiesForCity,
} from '../data/indianCities';
import { PropertyCard } from '../components/flats/PropertyCard';
import { PropertyFiltersBar } from '../components/flats/PropertyFiltersBar';
import { useDebounce } from '../hooks/useDebounce';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { ImageUploader } from '../components/common/ImageUploader';
import { LocationSelector } from '../components/common/LocationSelector';
import { SavedSearchPanel } from '../components/common/SavedSearchPanel';
import { CompactTransferCard } from '../components/flats/CompactTransferCard';
import { AppFiltersSheet } from '../components/common/AppFiltersSheet';
import { useAppMode } from '../utils/appMode';

export function RoomTransferPage() {
  const { user } = useAuth();
  const { coords, gpsState, refreshLocation } = useLocationContext();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isApp = useAppMode();

  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postOpen, setPostOpen] = useState(searchParams.get('post') === '1');
  const [appFiltersOpen, setAppFiltersOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    city: searchParams.get('city') || 'All',
    locality: '',
    college: searchParams.get('college') || '',
    societyName: searchParams.get('societyName') || '',
    blockNumber: '',
    radiusKm: searchParams.get('radiusKm') || '',
    minRent: '',
    maxRent: searchParams.get('maxRent') || '',
    propertyType: searchParams.get('propertyType') || 'All',
    sharingType: 'All',
    preferredGender: 'Any',
    availableBefore: '',
  });

  const [form, setForm] = useState({
    studentName: user?.fullName || '',
    college: user?.organization || '',
    title: '',
    description: '',
    country: user?.country || 'India',
    state: user?.state || 'Delhi',
    city: user?.city || 'Delhi NCR',
    sector: user?.sector || 'Hauz Khas',
    locality: user?.locality || 'Hauz Khas',
    societyName: user?.societyName || '',
    blockNumber: user?.block || '',
    floorNumber: user?.floor || '',
    coordinates: user?.coordinates || null,
    propertyType: '2BHK',
    sharingType: 'Single Occupancy',
    furnishing: 'Fully Furnished',
    monthlyRent: 12000,
    securityDeposit: 12000,
    transferCommission: 0,
    preferredGender: 'Any',
    availableFrom: new Date().toISOString().slice(0, 10),
    availableImmediately: false,
    moveOutDate: '',
    transferReason: 'Internship / Semester Completion',
    allowWhatsapp: true,
    whatsappNumber: user?.phone?.replace('+91', '') || '',
    amenities: ['WiFi', 'Washing Machine', 'Kitchen', 'Fridge'],
    images: [],
  });

  const loadTransfers = useCallback(async (f, activeCoords) => {
    setLoading(true);
    try {
      const params = { ...f, category: 'room_transfer' };
      if (activeCoords?.lat != null && activeCoords?.lng != null) {
        params.viewerLat = activeCoords.lat;
        params.viewerLng = activeCoords.lng;
      }
      Object.keys(params).forEach((k) => {
        if (params[k] === '' || params[k] === 'All' || params[k] === 'Any') {
          delete params[k];
        }
      });
      const { data } = await propertyApi.list(params);
      setTransfers(data.properties || []);
    } catch {
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedFilters = useDebounce(filters, 260);

  useEffect(() => {
    loadTransfers(debouncedFilters, coords);
  }, [debouncedFilters, coords, loadTransfers]);

  const updateFilter = (key, val) => setFilters((prev) => ({ ...prev, [key]: val }));

  const resetFilters = () =>
    setFilters({
      q: '',
      city: 'All',
      locality: '',
      college: '',
      societyName: '',
      blockNumber: '',
      radiusKm: '',
      minRent: '',
      maxRent: '',
      propertyType: 'All',
      sharingType: 'All',
      preferredGender: 'Any',
      availableBefore: '',
    });

  const openPostModal = () => {
    if (!user) {
      toast.info('Please sign in with email or Gmail to post your room transfer.');
      navigate('/login');
      return;
    }
    setForm((prev) => ({
      ...prev,
      studentName: prev.studentName || user.fullName,
      college: prev.college || user.organization || '',
      country: user.country || prev.country || 'India',
      state: user.state || prev.state || '',
      city: user.city || prev.city,
      sector: user.sector || user.locality || prev.sector,
      locality: user.locality || user.sector || prev.locality,
      societyName: user.societyName || prev.societyName,
      blockNumber: user.block || prev.blockNumber,
      floorNumber: user.floor || prev.floorNumber,
    }));
    setPostOpen(true);
  };

  const handleSubmitTransfer = async (e, targetStatus = 'available') => {
    e?.preventDefault();
    if (!form.societyName?.trim()) {
      toast.error('Please select or add a Society / Apartment name.');
      return;
    }
    if (!form.blockNumber?.trim()) {
      toast.error('Please enter a Block number.');
      return;
    }
    const cleanCommission = Number(form.transferCommission || 0);
    if (!Number.isFinite(cleanCommission) || cleanCommission < 0 || cleanCommission > 1500) {
      toast.error('Tenant transfer commission must be between ₹0 and ₹1,500.');
      return;
    }
    setSubmitting(true);
    try {
      await propertyApi.create({
        ...form,
        status: targetStatus,
        country: (form.country || 'India').trim(),
        state: (form.state || '').trim(),
        city: (form.city || '').trim(),
        sector: (form.sector || form.locality || '').trim(),
        locality: (form.locality || form.sector || '').trim(),
        societyName: form.societyName.trim(),
        blockNumber: form.blockNumber.trim(),
        floorNumber: (form.floorNumber || '').trim(),
        listingCategory: 'room_transfer',
        occupancyType: form.sharingType === 'Single Occupancy' ? 'Private Room' : 'Shared Room',
        totalRooms: 2,
        availableRooms: 1,
        monthlyRent: Number(form.monthlyRent),
        securityDeposit: Number(form.securityDeposit),
        transferCommission: cleanCommission,
      });
      toast.success(
        targetStatus === 'draft'
          ? 'Room Transfer saved as draft under My Listings.'
          : 'Your Room Transfer listing is live for students!'
      );
      setPostOpen(false);
      setSearchParams({});
      loadTransfers(filters, coords);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post room transfer.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAmenity = (a) => {
    setForm((p) => ({
      ...p,
      amenities: p.amenities.includes(a) ? p.amenities.filter((x) => x !== a) : [...p.amenities, a],
    }));
  };

  return (
    <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${isApp ? 'max-w-2xl pb-6 pt-2' : 'max-w-7xl py-8'}`}>
      {isApp ? (
        <>
          {/* Screen 2: Compact Photo Hero Card */}
          <div className="relative h-40 w-full overflow-hidden rounded-2xl shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80"
              alt="Room Transfers"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <span className="absolute right-3 top-3 rounded-full bg-[#0D9458] px-3 py-1 text-[11px] font-bold text-white shadow-sm">
              Zero Broker
            </span>
            <div className="absolute bottom-3.5 left-4">
              <h2 className="text-lg font-extrabold text-white">Room Transfers</h2>
              <p className="text-xs font-semibold text-white/90">₹1,500+</p>
            </div>
            <button
              type="button"
              onClick={openPostModal}
              aria-label="Post Room Transfer"
              className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-md transition active:scale-95"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Radius + Filters Pill */}
          <div className="mt-4">
            <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Radius</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                {[
                  { value: '1', label: '1 km' },
                  { value: '3', label: '3 km' },
                  { value: '5', label: '5 km' },
                  { value: '10', label: '10 km' },
                ].map((r) => {
                  const active = String(filters.radiusKm) === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => updateFilter('radiusKm', active ? '' : r.value)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'bg-[#0D9458] text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => refreshLocation()}
                disabled={gpsState === 'loading'}
                aria-label="Use GPS location"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {gpsState === 'loading' ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#0D9458]" />
                ) : (
                  <LocateFixed className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                )}
              </button>
            </div>

            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => setAppFiltersOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-1.5 text-xs font-bold text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#0D9458]" />
                Filters
              </button>
            </div>
          </div>

          {/* Compact Listing Cards */}
          <div className="mt-4 space-y-3">
            {loading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : transfers.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="No room transfers match these filters"
                description="Reset filters or post a room transfer."
                action={
                  <button
                    onClick={resetFilters}
                    className="rounded-full bg-[#0D9458] px-5 py-2 text-xs font-bold text-white"
                  >
                    Show All
                  </button>
                }
              />
            ) : (
              transfers.map((item) => (
                <CompactTransferCard key={item._id} property={item} variant="view" />
              ))
            )}
          </div>

          <AppFiltersSheet
            open={appFiltersOpen}
            onClose={() => setAppFiltersOpen(false)}
            initialFilters={filters}
            onReset={resetFilters}
            onApply={(applied) =>
              setFilters((prev) => ({
                ...prev,
                radiusKm: applied.radiusKm ?? prev.radiusKm,
                propertyType: applied.propertyType || 'All',
                maxRent: applied.maxRent ?? '',
              }))
            }
          />
        </>
      ) : (
        <>
          <div className="rounded-3xl border border-brand-200 bg-gradient-to-r from-brand-50 via-white to-emerald-50 p-6 shadow-soft sm:p-8 dark:border-brand-800 dark:from-slate-900 dark:to-brand-950">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                    <ArrowRightLeft className="h-3.5 w-3.5" /> Student Room Transfer
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-700 ring-1 ring-brand-200 dark:bg-slate-800 dark:text-brand-300">
                    <ShieldCheck className="h-3.5 w-3.5" /> Zero Broker • Tenant Commission Under ₹1,500
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
                  Leaving your flat or room? Pass it directly to a fellow student.
                </h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Skip brokers and avoid losing your security deposit. Incoming students get verified
                  society, block, floor, rent, deposit, and real photos directly from outgoing seniors.
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
                <button
                  onClick={openPostModal}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
                >
                  <PlusCircle className="h-4 w-4" />
                  Post Room Transfer (Free)
                </button>
                <p className="text-center text-[11px] font-semibold text-brand-700 dark:text-brand-300">
                  100% Free • Takes 90 seconds
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-brand-200/60 pt-5 text-xs sm:grid-cols-3 dark:border-brand-800/60">
              {[
                'Society, Block & Floor details upfront',
                'Direct WhatsApp & In-App Student Chat',
                'Final transfer subject to property owner approval',
              ].map((point) => (
                <div key={point} className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
                  {point}
                </div>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Radius:</span>
                {[
                  { value: '', label: 'All Distances' },
                  { value: '1', label: 'Within 1 km' },
                  { value: '3', label: 'Within 3 km' },
                  { value: '5', label: 'Within 5 km' },
                  { value: '10', label: 'Within 10 km' },
                  { value: '20', label: 'Within 20 km' },
                ].map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => updateFilter('radiusKm', r.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                      String(filters.radiusKm) === r.value
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => refreshLocation()}
                disabled={gpsState === 'loading'}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {gpsState === 'loading' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <LocateFixed className="h-3.5 w-3.5 text-brand-600" />
                )}
                {coords ? 'Refresh Location' : 'Detect Location'}
              </button>
            </div>

            <PropertyFiltersBar
              filters={filters}
              onChange={updateFilter}
              onReset={resetFilters}
              hideCategory
            />

            <SavedSearchPanel
              targetType="room_transfer"
              currentFilters={filters}
              onApplySearch={(s) =>
                setFilters((prev) => ({
                  ...prev,
                  city: s.city || 'All',
                  locality: s.sector || '',
                  societyName: s.societyName || '',
                  blockNumber: s.block || '',
                  minRent: s.budgetMin || '',
                  maxRent: s.budgetMax || '',
                  sharingType: s.roomSharingPreference || 'All',
                  preferredGender: s.preferredGender || 'Any',
                }))
              }
            />
          </div>

          {/* Results */}
          <div className="mt-8">
            {loading ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : transfers.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="No room transfers match these filters"
                description="Try clearing the college or block filter, or be the first to post a room transfer in this locality."
                action={
                  <button
                    onClick={resetFilters}
                    className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Show All Room Transfers
                  </button>
                }
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {transfers.map((item) => (
                  <PropertyCard
                    key={item._id}
                    property={item}
                    onDeleted={(deletedId) =>
                      setTransfers((prev) => prev.filter((t) => t._id !== deletedId))
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Post Room Transfer Modal */}
      <Modal
        open={postOpen}
        onClose={() => {
          setPostOpen(false);
          setSearchParams({});
        }}
        title="Post a Student Room Transfer (100% Free)"
        subtitle="Share exact society, block, floor, rent, deposit, and room photos so another student can take over seamlessly."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmitTransfer} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Your Name (Student)
              </label>
              <input
                required
                value={form.studentName}
                onChange={(e) => setForm((p) => ({ ...p, studentName: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                College / University
              </label>
              <input
                required
                list="transfer-colleges"
                value={form.college}
                onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))}
                placeholder="e.g. IIT Delhi, Amity Noida..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <datalist id="transfer-colleges">
                {POPULAR_COLLEGES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Transfer Title
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Room Transfer: Furnished Single Room in Supertech Sec 62"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <LocationSelector
            requireSocietyAndBlock
            showFloor
            value={{
              country: form.country,
              state: form.state,
              city: form.city,
              sector: form.sector,
              locality: form.locality,
              societyName: form.societyName,
              block: form.blockNumber,
              floor: form.floorNumber,
              coordinates: form.coordinates,
            }}
            onChange={(loc) =>
              setForm((p) => ({
                ...p,
                country: loc.country,
                state: loc.state,
                city: loc.city,
                sector: loc.sector,
                locality: loc.locality,
                societyName: loc.societyName,
                blockNumber: loc.block,
                floorNumber: loc.floor,
                coordinates: loc.coordinates,
              }))
            }
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Monthly Rent (₹)
              </label>
              <input
                type="number"
                required
                min={1000}
                value={form.monthlyRent}
                onChange={(e) => setForm((p) => ({ ...p, monthlyRent: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.securityDeposit}
                onChange={(e) => setForm((p) => ({ ...p, securityDeposit: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Tenant Transfer Commission (Max ₹1,500)
              </label>
              <input
                type="number"
                min={0}
                max={1500}
                value={form.transferCommission}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    transferCommission: Math.min(1500, Math.max(0, Number(e.target.value || 0))),
                  }))
                }
                placeholder="0 - 1500"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {[0, 500, 1000, 1500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, transferCommission: amt }))}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                      Number(form.transferCommission) === amt
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-brand-50 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {amt === 0 ? '₹0' : `₹${amt}`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Flat Type
              </label>
              <select
                value={form.propertyType}
                onChange={(e) => setForm((p) => ({ ...p, propertyType: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Sharing Type
              </label>
              <select
                value={form.sharingType}
                onChange={(e) => setForm((p) => ({ ...p, sharingType: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {SHARING_TYPES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Gender Pref
              </label>
              <select
                value={form.preferredGender}
                onChange={(e) => setForm((p) => ({ ...p, preferredGender: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option>Any</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Available From
              </label>
              <input
                type="date"
                required={!form.availableImmediately}
                disabled={form.availableImmediately}
                value={form.availableFrom}
                onChange={(e) => setForm((p) => ({ ...p, availableFrom: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={form.availableImmediately}
                onChange={(e) =>
                  setForm((p) => ({ ...p, availableImmediately: e.target.checked }))
                }
                className="rounded text-brand-600"
              />
              Available Immediately
            </label>
            <div className="flex items-center gap-2">
              <span className="shrink-0 text-xs font-semibold text-slate-500">Move-out Date:</span>
              <input
                type="date"
                value={form.moveOutDate}
                onChange={(e) => setForm((p) => ({ ...p, moveOutDate: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                WhatsApp Number (Optional Direct Contact)
              </label>
              <input
                type="tel"
                maxLength={10}
                value={form.whatsappNumber}
                onChange={(e) =>
                  setForm((p) => ({ ...p, whatsappNumber: e.target.value.replace(/\D/g, '') }))
                }
                placeholder="10-digit WhatsApp number"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Reason for Leaving
              </label>
              <input
                value={form.transferReason}
                onChange={(e) => setForm((p) => ({ ...p, transferReason: e.target.value }))}
                placeholder="e.g. Graduating / Internship relocation"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
              Room Details & Existing Flatmates
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Mention furnishings, maid/cook setup, WiFi split, and existing roommates..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <ImageUploader
            multiple
            label="Upload Actual Room Photographs"
            images={form.images}
            onChange={(imgs) => setForm((p) => ({ ...p, images: imgs }))}
          />

          <div className="flex flex-wrap gap-1.5">
            {AMENITIES_LIST.slice(0, 10).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => toggleAmenity(a)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  form.amenities.includes(a)
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setPostOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSubmitTransfer(null, 'draft')}
              className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-60"
            >
              Save Draft
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-bold text-white hover:bg-brand-700"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Publish Room Transfer Free
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

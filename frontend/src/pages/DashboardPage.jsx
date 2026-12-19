import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  MessageSquare,
  HeartHandshake,
  ArrowRightLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Building,
  Building2,
  MapPin,
  LocateFixed,
  Loader2,
  Plus,
  Clock,
  ShieldCheck,
  BadgeCheck,
  ChevronRight,
  Settings,
  HelpCircle,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';
import { matchApi, propertyApi, resolveMediaUrl, societyApi } from '../services/api';
import { useAppMode } from '../utils/appMode';
import { INDIAN_STATES, getLocalitiesForCity } from '../data/indianCities';
import { FlatmateCard } from '../components/flatmates/FlatmateCard';
import { PropertyCard } from '../components/flats/PropertyCard';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { Modal } from '../components/common/Modal';
import { CityCombobox } from '../components/common/CityCombobox';

const RADIUS_OPTIONS = [1, 3, 5, 10, 20];

export function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isApp = useAppMode();
  const [myTransfersCount, setMyTransfersCount] = useState(0);
  const [supportOpen, setSupportOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const {
    coords,
    detectedLocation,
    gpsState,
    gpsError,
    poorAccuracy,
    locationAccuracy,
    radiusKm,
    setRadiusKm,
    refreshLocation,
  } = useLocationContext();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submittingSociety, setSubmittingSociety] = useState(false);
  const [societyForm, setSocietyForm] = useState({
    societyName: '',
    city: user?.city || detectedLocation?.city || 'Delhi NCR',
    sector: user?.sector || detectedLocation?.sector || '',
    state: user?.state || detectedLocation?.state || 'Delhi',
    country: user?.country || 'India',
    blocks: '',
    useCurrentCoords: true,
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const params = { radiusKm };
      if (coords?.lat != null && coords?.lng != null) {
        params.lat = coords.lat;
        params.lng = coords.lng;
      }
      const res = await matchApi.dashboard(params);
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [coords?.lat, coords?.lng, radiusKm]);

  useEffect(() => {
    loadDashboard();
    if (isApp) {
      propertyApi
        .mine()
        .then((res) => setMyTransfersCount((res.data.properties || []).length))
        .catch(() => {});
    }
  }, [loadDashboard, isApp]);

  const handleRefreshGps = async () => {
    const res = await refreshLocation();
    if (res.ok) {
      toast.success(
        res.location?.city
          ? `Location updated: ${res.location.sector ? `${res.location.sector}, ` : ''}${res.location.city}`
          : 'GPS coordinates refreshed!'
      );
    } else if (res.error) {
      toast.info(res.error);
    }
  };

  const handleOpenSubmitSociety = () => {
    setSocietyForm({
      societyName: '',
      city: user?.city || detectedLocation?.city || 'Delhi NCR',
      sector: user?.sector || detectedLocation?.sector || '',
      state: user?.state || detectedLocation?.state || 'Delhi',
      country: user?.country || 'India',
      blocks: '',
      useCurrentCoords: Boolean(coords?.lat != null && coords?.lng != null),
    });
    setSubmitModalOpen(true);
  };

  const handleSubmitSociety = async (e) => {
    e.preventDefault();
    if (!societyForm.societyName.trim() || !societyForm.city.trim()) {
      toast.error('Please enter both society name and city.');
      return;
    }
    setSubmittingSociety(true);
    try {
      const blocks = societyForm.blocks
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean);
      await societyApi.submit({
        societyName: societyForm.societyName.trim(),
        city: societyForm.city.trim(),
        sector: societyForm.sector.trim(),
        locality: societyForm.sector.trim(),
        state: societyForm.state.trim(),
        country: societyForm.country.trim() || 'India',
        blocks,
        ...(societyForm.useCurrentCoords && coords?.lat != null && coords?.lng != null
          ? { latitude: coords.lat, longitude: coords.lng }
          : {}),
      });
      toast.success('Society submitted for verification! Pending admin review.');
      setSubmitModalOpen(false);
      loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit society.');
    } finally {
      setSubmittingSociety(false);
    }
  };

  const stats = data?.stats || {};
  const recommendedRoommates = data?.recommendedRoommates || [];
  const sameSocietyRoommates = data?.sameSocietyRoommates || [];
  const nearbySocieties = data?.nearbySocieties || [];
  const nearbyRoomTransfers = data?.nearbyRoomTransfers || [];
  const recentListings = data?.recentListings || [];

  const locationSummary =
    detectedLocation?.sector && detectedLocation?.city
      ? `${detectedLocation.sector}, ${detectedLocation.city}`
      : user?.societyName
      ? `${user.societyName}${user.block ? ` (${user.block})` : ''}, ${user.city}`
      : [user?.sector || user?.locality, user?.city].filter(Boolean).join(', ') || 'Location not set';

  const modalLocalities = getLocalitiesForCity(societyForm.city);

  if (isApp) {
    const myPostsCount = myTransfersCount + (user?.onboardingCompleted ? 1 : 0);
    const subtitleParts = [
      user?.professionStatus,
      user?.organization || user?.college || user?.company || user?.city,
    ]
      .filter(Boolean)
      .join(' • ');

    const initials = String(user?.fullName || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');

    const menuItems = [
      { label: 'My Room Transfers', icon: ArrowRightLeft, to: '/my-transfers' },
      { label: 'Nearby Room Transfers', icon: MapPin, to: '/nearby-transfers' },
      { label: 'Nearby Societies', icon: Building2, to: '/roommates' },
      { label: 'Settings', icon: Settings, to: '/settings' },
      { label: 'Help & Support', icon: HelpCircle, onClick: () => setSupportOpen(true) },
      {
        label: 'Log Out',
        icon: LogOut,
        onClick: () => {
          logout();
          navigate('/');
        },
      },
    ];

    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-6 pt-2">
        {/* Screen 6: Profile Header Card */}
        <Link
          to="/settings"
          className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0D9458] text-base font-extrabold text-white shadow-sm">
              {user?.avatar && !avatarFailed ? (
                <img
                  src={resolveMediaUrl(user.avatar)}
                  alt={user.fullName}
                  onError={() => setAvatarFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials || 'RM'}</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate text-base font-extrabold text-slate-900 dark:text-white">
                  {user?.fullName || 'ROOMIXA Member'}
                </h1>
                {user?.verificationStatus === 'verified' || user?.isStudentVerified ? (
                  <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-[#0D9458]" />
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {subtitleParts || user?.email || user?.phone || 'Complete your profile'}
              </p>
            </div>
          </div>
          <ChevronRight className="h-4.5 w-4.5 shrink-0 text-slate-400" />
        </Link>

        {/* My Posts Mint Strip */}
        <Link
          to="/my-transfers"
          className="flex items-center justify-between rounded-2xl bg-[#E8F7EF] px-4 py-3.5 transition active:scale-[0.99] dark:bg-emerald-950/50"
        >
          <div className="flex items-center gap-2.5">
            <ArrowRightLeft className="h-4.5 w-4.5 text-[#0D9458] dark:text-emerald-400" />
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">
              My Posts
            </span>
          </div>
          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
            {myPostsCount}
          </span>
        </Link>

        {/* Grouped Menu Rows */}
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const rowClass =
              'flex w-full items-center justify-between px-4 py-3.5 text-left transition active:bg-slate-50 dark:active:bg-slate-800/60';

            if (item.to) {
              return (
                <Link key={item.label} to={item.to} className={rowClass}>
                  <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    <Icon className="h-4.5 w-4.5 text-[#0D9458]" strokeWidth={1.9} />
                    {item.label}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </Link>
              );
            }

            return (
              <button key={item.label} type="button" onClick={item.onClick} className={rowClass}>
                <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  <Icon className="h-4.5 w-4.5 text-[#0D9458]" strokeWidth={1.9} />
                  {item.label}
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
            );
          })}
        </div>

        <Modal
          open={supportOpen}
          onClose={() => setSupportOpen(false)}
          title="Help & Support"
        >
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p>
              Need help with a room transfer, roommate post, or account? Reach out anytime:
            </p>
            <div className="rounded-xl bg-[#E8F7EF] p-3 text-xs font-bold text-[#0D9458]">
              Email: support@roomixa.in
            </div>
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              className="w-full rounded-xl bg-[#0D9458] py-2.5 text-xs font-bold text-white"
            >
              Close
            </button>
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + GPS Controls */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> Free ROOMIXA Dashboard • Find Roommates &amp; Room Transfer
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            Welcome back, {user?.fullName?.split(' ')[0]}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
              <MapPin className="h-3.5 w-3.5 text-brand-600" />
              {locationSummary}
            </span>
            {coords ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                GPS Active • {radiusKm} km radius
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                Manual city/society mode
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            {RADIUS_OPTIONS.map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setRadiusKm(km)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  radiusKm === km
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 hover:text-brand-700 dark:text-slate-300'
                }`}
              >
                {km} km
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRefreshGps}
            disabled={gpsState === 'loading'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {gpsState === 'loading' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600" />
            ) : (
              <LocateFixed className="h-3.5 w-3.5 text-brand-600" />
            )}
            Refresh Location
          </button>

          <Link
            to="/room-transfer?post=1"
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
          >
            Post Room Transfer
          </Link>
        </div>
      </div>

      {/* Non-blocking GPS Denial / Fallback Banner */}
      {gpsState === 'denied' && gpsError && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{gpsError}</span>
          </div>
          <Link to="/settings" className="font-bold underline">
            Edit manual society &amp; locality
          </Link>
        </div>
      )}

      {gpsState === 'granted' && poorAccuracy && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Low GPS precision (±{Math.max(1, Math.round((locationAccuracy || 1500) / 1000))} km).
              Society distances are approximate — pick your city/sector manually if needed.
            </span>
          </div>
          <Link to="/settings" className="font-bold underline">
            Select location manually
          </Link>
        </div>
      )}

      {/* My Roommate Need Post Card (Re-postable anytime even after deleting) */}
      <div className="animate-fade-up mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-4 sm:flex-row sm:items-center dark:border-brand-800 dark:bg-brand-950/40">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
          <div>
            {user?.onboardingCompleted ? (
              <>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Your Roommate Need Post is LIVE ({user.societyName || user.city})
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Jisko roommate banna hoga wo aapko direct chat me apni details share kar sakta hai. Aap jab chahein ise edit ya delete kar sakte hain.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  My Roommate Need Post: Not Posted / Deleted
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Abhi aapki profile private hai. Agar aapko baad me roommate ki need ho to yahan se 1 click me post kar sakte hain!
                </p>
              </>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            to="/roommates?postNeed=1"
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
          >
            {user?.onboardingCompleted ? 'Manage / Edit Post' : 'Post Roommate Need'}
          </Link>
        </div>
      </div>

      {/* Live DB KPI Summary Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          {
            label: 'Nearby Societies',
            value: stats.nearbySocietiesCount ?? nearbySocieties.length,
            icon: Building,
            to: '#nearby-societies',
            color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50',
          },
          {
            label: 'Same Society Peers',
            value: stats.sameSocietyRoommatesCount ?? sameSocietyRoommates.length,
            icon: Users,
            to: '/roommates?societyScope=same_society',
            color: 'text-brand-600 bg-brand-50 dark:bg-brand-950/50',
          },
          {
            label: 'Nearby Transfers',
            value: stats.nearbyTransfersCount ?? nearbyRoomTransfers.length,
            icon: ArrowRightLeft,
            to: '/room-transfer',
            color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50',
          },
          {
            label: 'Accepted Matches',
            value: stats.acceptedConnections ?? 0,
            icon: HeartHandshake,
            to: '/connections',
            color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/50',
          },
          {
            label: 'Unread Chats',
            value: stats.unreadMessages ?? 0,
            icon: MessageSquare,
            to: '/messages',
            color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50',
          },
        ].map((card) => {
          const inner = (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {card.value}
                </p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                <card.icon className="h-5 w-5" />
              </div>
            </div>
          );

          return card.to.startsWith('#') ? (
            <a key={card.label} href={card.to}>
              {inner}
            </a>
          ) : (
            <Link key={card.label} to={card.to}>
              {inner}
            </Link>
          );
        })}
      </div>

      {/* SECTION 1: Recommended Roommates */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Recommended Roommates
            </h2>
            <p className="text-xs text-slate-500">
              Ranked by society proximity, college/workplace fit, and lifestyle compatibility
            </p>
          </div>
          <Link
            to="/roommates"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : recommendedRoommates.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              No compatible roommates found yet in this area.{' '}
              <Link to="/roommates" className="font-bold text-brand-600 underline">
                Expand city or radius filters
              </Link>
            </div>
          ) : (
            recommendedRoommates.map((m) => <FlatmateCard key={m._id} profile={m} />)
          )}
        </div>
      </section>

      {/* SECTION 2: Nearby Societies */}
      <section id="nearby-societies" className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Nearby Societies {coords ? `(Within ${radiusKm} km)` : user?.city ? `in ${user.city}` : ''}
            </h2>
            <p className="text-xs text-slate-500">
              Verified residential societies &amp; live roommate/room transfer counts from our database
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenSubmitSociety}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300"
            >
              <Plus className="h-3.5 w-3.5" /> Submit Missing Society
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : nearbySocieties.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              No verified societies found within {radiusKm} km. Try expanding to{' '}
              {radiusKm < 20 ? (
                <button
                  type="button"
                  onClick={() => setRadiusKm(radiusKm === 5 ? 10 : 20)}
                  className="font-bold text-brand-600 underline"
                >
                  {radiusKm === 5 ? '10 km' : '20 km'}
                </button>
              ) : (
                'another city'
              )}{' '}
              or{' '}
              <button
                type="button"
                onClick={handleOpenSubmitSociety}
                className="font-bold text-brand-600 underline"
              >
                submit your society
              </button>
              .
            </div>
          ) : (
            nearbySocieties.map((soc) => (
              <div
                key={soc._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60">
                      <Building className="h-4 w-4" />
                    </span>
                    {soc.verificationStatus === 'verified' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <ShieldCheck className="h-3 w-3" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        <Clock className="h-3 w-3" /> {soc.verificationStatus || 'Pending'}
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/societies/${encodeURIComponent(soc.societyKey || soc._id)}`}
                    className="mt-3 block truncate text-sm font-bold text-slate-900 hover:text-brand-600 dark:text-white"
                  >
                    {soc.societyName}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {[soc.sector || soc.locality, soc.city].filter(Boolean).join(', ')}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-brand-700 dark:text-brand-400">
                    {soc.distanceLabel}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <Link
                    to={`/roommates?city=${encodeURIComponent(soc.city)}&societyName=${encodeURIComponent(
                      soc.societyName
                    )}`}
                    className="font-semibold text-slate-700 hover:text-brand-600 dark:text-slate-200"
                    title={`${soc.availableRoommatesCount || 0} registered peers in society`}
                  >
                    {soc.lookingForRoommateCount ?? soc.availableRoommatesCount ?? 0} Looking
                    {soc.availableRoommatesCount > (soc.lookingForRoommateCount ?? 0)
                      ? ` • ${soc.availableRoommatesCount} Peers`
                      : ''}
                  </Link>
                  <Link
                    to={`/room-transfer?societyName=${encodeURIComponent(soc.societyName)}`}
                    className="font-semibold text-brand-600 hover:underline"
                  >
                    {soc.availableTransfersCount || 0} Transfers
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* SECTION 3: Roommates in Your Society */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Roommates in Your Society
              {user?.societyName ? ` (${user.societyName})` : ''}
            </h2>
            <p className="text-xs text-slate-500">
              Peers living in or looking inside your exact residential society and blocks
            </p>
          </div>
          <Link
            to="/roommates?societyScope=same_society"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            Filter Same Society <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {!user?.societyName ? (
            <div className="col-span-full flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <span>Add your current or target society to see roommates in the exact same complex.</span>
              <Link
                to="/settings"
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                Set My Society
              </Link>
            </div>
          ) : loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : sameSocietyRoommates.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              No active roommates found in <strong>{user.societyName}</strong> yet. Check{' '}
              <Link
                to="/roommates?societyScope=nearby_societies"
                className="font-bold text-brand-600 underline"
              >
                nearby societies
              </Link>{' '}
              in {user.city}.
            </div>
          ) : (
            sameSocietyRoommates.map((m) => <FlatmateCard key={m._id} profile={m} />)
          )}
        </div>
      </section>

      {/* SECTION 4: Nearby Room Transfers */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Nearby Room Transfers {coords ? `(Within ${radiusKm} km)` : ''}
            </h2>
            <p className="text-xs text-slate-500">
              Direct student room handovers near your coordinates or city — ₹0 brokerage
            </p>
          </div>
          <Link
            to={`/room-transfer${coords ? `?radiusKm=${radiusKm}` : ''}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            All Room Transfers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : nearbyRoomTransfers.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              No room transfers found within {radiusKm} km right now.{' '}
              <Link to="/room-transfer" className="font-bold text-brand-600 underline">
                Browse all transfers
              </Link>
            </div>
          ) : (
            nearbyRoomTransfers.map((p) => <PropertyCard key={p._id} property={p} />)
          )}
        </div>
      </section>

      {/* SECTION 5: Recently Added Listings */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Recently Added Listings
            </h2>
            <p className="text-xs text-slate-500">
              Freshly posted room transfers across your city &amp; campuses
            </p>
          </div>
          <Link
            to="/room-transfer"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            Explore Transfers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : recentListings.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              No recently posted room transfers yet.{' '}
              <Link to="/room-transfer?post=1" className="font-bold text-brand-600 underline">
                Be the first to post a room transfer
              </Link>
            </div>
          ) : (
            recentListings.map((p) => <PropertyCard key={p._id} property={p} />)
          )}
        </div>
      </section>

      {/* Submit Missing Society Modal */}
      <Modal
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        title="Submit Missing Society"
      >
        <form onSubmit={handleSubmitSociety} className="space-y-4">
          <p className="text-xs text-slate-500">
            Can&apos;t find your apartment or residential society? Submit it here. New societies
            are marked <strong>Pending</strong> until reviewed and verified by our team.
          </p>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Society / Apartment Name *
            </label>
            <input
              required
              value={societyForm.societyName}
              onChange={(e) => setSocietyForm((p) => ({ ...p, societyName: e.target.value }))}
              placeholder="e.g. Gaur City 2 / Sobha Dream Acres"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                City *
              </label>
              <CityCombobox
                required
                value={societyForm.city}
                stateFilter={societyForm.state}
                onChange={(cityName, cityState) =>
                  setSocietyForm((p) => ({
                    ...p,
                    city: cityName,
                    state: cityState || p.state,
                    sector: '',
                  }))
                }
                placeholder="Search any city in India..."
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                State
              </label>
              <select
                value={societyForm.state}
                onChange={(e) => setSocietyForm((p) => ({ ...p, state: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Sector / Locality
              </label>
              <input
                list="submit-society-localities"
                value={societyForm.sector}
                onChange={(e) => setSocietyForm((p) => ({ ...p, sector: e.target.value }))}
                placeholder="e.g. Sector 62, Bellandur..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <datalist id="submit-society-localities">
                {modalLocalities.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Blocks / Towers (Comma-separated)
              </label>
              <input
                value={societyForm.blocks}
                onChange={(e) => setSocietyForm((p) => ({ ...p, blocks: e.target.value }))}
                placeholder="e.g. Block A, Block B, Tower 1"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          {coords && (
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={societyForm.useCurrentCoords}
                onChange={(e) =>
                  setSocietyForm((p) => ({ ...p, useCurrentCoords: e.target.checked }))
                }
                className="rounded text-brand-600"
              />
              Attach my current GPS location to help pinpoint this society
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSubmitModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingSociety}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {submittingSociety && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit Society
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

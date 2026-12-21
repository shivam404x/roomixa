import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  ArrowRightLeft,
  Users,
  CheckCircle2,
  ArrowRight,
  MapPin,
  GraduationCap,
  Building,
  Download,
  Smartphone,
} from 'lucide-react';
import { propertyApi, matchApi } from '../services/api';
import { PropertyCard } from '../components/flats/PropertyCard';
import { FlatmateCard } from '../components/flatmates/FlatmateCard';
import { FreeBadge } from '../components/common/Badge';
import { CityCombobox } from '../components/common/CityCombobox';
import { APK_DOWNLOAD_URL, DownloadAppModal } from '../components/common/DownloadAppModal';
import { MobileAppHome } from '../components/home/MobileAppHome';
import { AuthPage } from './AuthPage';
import { useAuth } from '../context/AuthContext';
import { useAppMode } from '../utils/appMode';

export function LandingPage() {
  const navigate = useNavigate();
  const isApp = useAppMode();
  const { user, loading: authLoading } = useAuth();
  const [welcomeSkipped, setWelcomeSkipped] = useState(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.sessionStorage.getItem('roomixa_welcome_skipped'));
  });
  const [mode, setMode] = useState('room_transfer'); // 'roommates' | 'room_transfer'
  const [city, setCity] = useState('All');
  const [query, setQuery] = useState('');
  const [roomTransfers, setRoomTransfers] = useState([]);
  const [roommates, setRoommates] = useState([]);
  const [appModalOpen, setAppModalOpen] = useState(false);

  useEffect(() => {
    propertyApi
      .list({ limit: 3 })
      .then((res) => setRoomTransfers(res.data.properties || []))
      .catch(() => {});
    matchApi
      .discover({ limit: 3 })
      .then((res) => setRoommates(res.data.flatmates || []))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city && city !== 'All') params.set('city', city);
    if (query.trim()) params.set('q', query.trim());
    const qs = params.toString();
    const base = mode === 'roommates' ? '/roommates' : '/room-transfer';
    navigate(qs ? `${base}?${qs}` : base);
  };

  if (isApp) {
    if (!authLoading && !user && !welcomeSkipped) {
      return (
        <AuthPage
          mode="welcome"
          onSkipWelcome={() => {
            window.sessionStorage.setItem('roomixa_welcome_skipped', '1');
            setWelcomeSkipped(true);
          }}
        />
      );
    }

    return (
      <MobileAppHome
        mode={mode}
        setMode={setMode}
        city={city}
        setCity={setCity}
        query={query}
        setQuery={setQuery}
        handleSearch={handleSearch}
        roomTransfers={roomTransfers}
        roommates={roommates}
      />
    );
  }

  return (
    <div>
      {/* Clean White & Green Hero Focused on 2 Core Services */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 via-white to-white dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <FreeBadge />
            <p className="mt-4 text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
              ROOMIXA • Find &bull; Connect &bull; Share
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Find Your <span className="text-brand-600">Roommate</span>. Transfer Your{' '}
              <span className="text-brand-600">Room</span>. Save Brokerage.
            </h1>
            <p className="mt-4 text-base text-slate-600 sm:text-lg dark:text-slate-300">
              Built for students, bachelors, and working professionals across India. Zero brokerage,
              zero paid contact unlocking, and zero hidden charges — 100% free forever.
            </p>

            {/* Focused 2-Service Search Bar */}
            <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-slate-200 bg-white p-3 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <div className="flex justify-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setMode('roommates')}
                  className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                    mode === 'roommates'
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  1. Find Roommates
                </button>
                <button
                  type="button"
                  onClick={() => setMode('room_transfer')}
                  className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                    mode === 'room_transfer'
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300'
                  }`}
                >
                  <ArrowRightLeft className="h-4 w-4" />
                  2. Room Transfer
                </button>
              </div>

              <form onSubmit={handleSearch} className="mt-3 flex flex-col gap-2 sm:flex-row">
                <CityCombobox
                  allowAll
                  value={city}
                  onChange={(cityName) => setCity(cityName)}
                  placeholder="All Cities"
                  className="sm:w-52"
                  inputClassName="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-8 text-sm font-semibold focus:border-brand-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />

                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      mode === 'roommates'
                        ? 'Search college, locality, sector, lifestyle...'
                        : 'Search college, society, block, sector...'
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-brand-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-2xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
                >
                  Search Free
                </button>
              </form>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" /> Verified Students
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" /> Direct Student Contact
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" /> ₹0 Brokerage &amp; No Paid Unlocks
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Two Core Services Overview */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          <Link
            to="/roommates"
            className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:border-brand-400 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900 group-hover:text-brand-600 dark:text-white">
              1. Find Compatible Roommates
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Filter by college/university, city &amp; sector, rent budget, gender, room sharing
              preference, and lifestyle habits — then connect &amp; chat directly.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-600">
              Browse Roommates <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            to="/room-transfer"
            className="group rounded-3xl border border-brand-200 bg-brand-50/50 p-6 shadow-card transition hover:border-brand-500 dark:border-brand-800 dark:bg-brand-950/30"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
              <ArrowRightLeft className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900 group-hover:text-brand-600 dark:text-white">
              2. Student Room Transfer
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Leaving your rented room? Post society, block, floor, rent, deposit, and real photos
              so another student can take it over cleanly (subject to owner approval).
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-600">
              Explore Room Transfers <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        {/* Delhi & Gurugram Society Directory Quick-Launch */}
        <div className="animate-fade-up mt-6 flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/60">
              <Building className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Delhi &amp; Gurugram Societies — Chhoti aur Badi Sabhi Societies
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Apni society par click karein aur dekhein kis ko roommate, room, ya transfer ki need hai.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/roommates?city=Delhi%20NCR"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Delhi NCR Societies
            </Link>
            <Link
              to="/roommates?city=Gurugram"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Gurugram Societies
            </Link>
            <Link
              to="/roommates"
              className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-700"
            >
              Explore All Societies <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Student Room Transfers */}
      {roomTransfers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Latest Student Room Transfers
              </h2>
              <p className="text-sm text-slate-500">
                Direct student-to-student handovers • Subject to property owner approval
              </p>
            </div>
            <Link
              to="/room-transfer"
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {roomTransfers.map((p) => (
              <PropertyCard key={p._id} property={p} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Roommates */}
      {roommates.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Compatible Student Roommates
              </h2>
              <p className="text-sm text-slate-500">
                Matched by college, locality, sharing preference, and lifestyle.
              </p>
            </div>
            <Link
              to="/roommates"
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline"
            >
              Find roommates <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {roommates.slice(0, 2).map((f) => (
              <FlatmateCard key={f._id} profile={f} />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-700 p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <GraduationCap className="h-3.5 w-3.5" /> Zero Brokerage • 100% Free Forever
            </span>
            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Vacating your room or looking for a roommate?
            </h2>
            <p className="mt-2 text-sm text-emerald-100">
              Sign in with email or Gmail in seconds — zero subscriptions, zero paid unlocks.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/room-transfer?post=1"
              className="rounded-2xl bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow-sm hover:bg-emerald-50"
            >
              Post Room Transfer
            </Link>
            <Link
              to="/roommates"
              className="rounded-2xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
            >
              Find Roommates
            </Link>
            <button
              type="button"
              onClick={() => setAppModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200/40 bg-emerald-950/30 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-950/50"
            >
              <Smartphone className="h-4 w-4" /> Get App (.apk)
            </button>
          </div>
        </div>
      </section>

      {/* Android App Download Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-brand-200 bg-brand-50/70 p-6 sm:flex-row sm:items-center dark:border-brand-800 dark:bg-brand-950/30">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Use ROOMIXA as an Android App (.apk)
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Download ROOMIXA Android APK or install directly on your home screen — instant room alerts &amp; chat.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={APK_DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
            >
              <Download className="h-3.5 w-3.5" /> Download APK
            </a>
            <button
              type="button"
              onClick={() => setAppModalOpen(true)}
              className="rounded-xl border border-brand-300 bg-white px-4 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-50 dark:border-brand-700 dark:bg-slate-900 dark:text-brand-300"
            >
              Install Guide &amp; Options
            </button>
          </div>
        </div>
      </section>

      <DownloadAppModal open={appModalOpen} onClose={() => setAppModalOpen(false)} />
    </div>
  );
}

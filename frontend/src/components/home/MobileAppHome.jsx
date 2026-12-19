import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Users,
  ArrowRightLeft,
  PlusCircle,
  Bookmark,
  Building2,
  MapPin,
  ChevronRight,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PropertyCard } from '../flats/PropertyCard';
import { FlatmateCard } from '../flatmates/FlatmateCard';

const QUICK_CITIES = ['All', 'Delhi NCR', 'Gurugram', 'Noida', 'Bengaluru', 'Pune', 'Hyderabad'];

const FEATURED_SOCIETIES = [
  { name: 'DLF Phase 3', city: 'Gurugram' },
  { name: 'Sector 56', city: 'Gurugram' },
  { name: 'Palam Vihar', city: 'Gurugram' },
  { name: 'Mukherjee Nagar', city: 'Delhi NCR' },
  { name: 'Laxmi Nagar', city: 'Delhi NCR' },
  { name: 'Hauz Khas', city: 'Delhi NCR' },
];

export function MobileAppHome({
  mode,
  setMode,
  city,
  setCity,
  query,
  setQuery,
  handleSearch,
  roomTransfers,
  roommates,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.fullName?.split(' ')[0];

  const handleCitySelect = (selectedCity) => {
    setCity(selectedCity);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 pb-6 pt-3">
      {/* Top Greeting + Selected City */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Zero Brokerage
          </p>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {firstName ? `Hi, ${firstName}` : 'Explore ROOMIXA'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate(user ? '/my-transfers' : '/login')}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <Sparkles className="h-3.5 w-3.5 text-brand-600" />
          {user ? 'My Posts' : 'Sign In'}
        </button>
      </div>

      {/* Compact App Search Box */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setMode('room_transfer')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'room_transfer'
                ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-400'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <ArrowRightLeft className="h-3.5 w-3.5" /> Room Transfer
          </button>
          <button
            type="button"
            onClick={() => setMode('roommates')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'roommates'
                ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-400'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Roommates
          </button>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Society, sector, college..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm font-medium focus:border-brand-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm active:scale-95"
          >
            Search
          </button>
        </form>

        {/* City Chips */}
        <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {QUICK_CITIES.map((c) => {
            const active = city === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => handleCitySelect(c)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {c !== 'All' && <MapPin className="h-3 w-3" />}
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2 Clean Core Action Tiles */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          to={city !== 'All' ? `/roommates?city=${encodeURIComponent(city)}` : '/roommates'}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-card active:scale-[0.98] dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <Users className="h-5 w-5" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">Find Roommates</p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Match &amp; chat direct
            </p>
          </div>
        </Link>

        <Link
          to={city !== 'All' ? `/room-transfer?city=${encodeURIComponent(city)}` : '/room-transfer'}
          className="flex flex-col justify-between rounded-2xl border border-brand-200 bg-brand-50/70 p-4 shadow-card active:scale-[0.98] dark:border-brand-800 dark:bg-brand-950/40"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
            <ArrowRightLeft className="h-5 w-5" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">Room Transfer</p>
            <p className="mt-0.5 text-[11px] text-brand-700 dark:text-brand-300">
              Zero broker rooms
            </p>
          </div>
        </Link>
      </div>

      {/* Quick Action Strip */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <Link
          to="/room-transfer?post=1"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm"
        >
          <PlusCircle className="h-3.5 w-3.5" /> Post Room
        </Link>
        <Link
          to="/roommates?postNeed=1"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-700 dark:border-brand-800 dark:bg-slate-900 dark:text-brand-300"
        >
          <PlusCircle className="h-3.5 w-3.5" /> Post Need
        </Link>
        <Link
          to="/connections"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <UserCheck className="h-3.5 w-3.5" /> Connections
        </Link>
        <Link
          to="/saved"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <Bookmark className="h-3.5 w-3.5" /> Saved
        </Link>
      </div>

      {/* Delhi & Gurugram Societies Strip */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
            <Building2 className="h-4 w-4 text-brand-600" /> Top Societies
          </h2>
          <Link
            to="/roommates"
            className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-600"
          >
            All <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {FEATURED_SOCIETIES.map((soc) => (
            <Link
              key={soc.name}
              to={`/roommates?city=${encodeURIComponent(soc.city)}&q=${encodeURIComponent(soc.name)}`}
              className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{soc.name}</p>
              <p className="text-[10px] font-medium text-slate-400">{soc.city}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Room Transfers Carousel */}
      {roomTransfers.length > 0 && (
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Room Transfers Near You
            </h2>
            <Link
              to="/room-transfer"
              className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-600"
            >
              See all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
            {roomTransfers.map((p) => (
              <div key={p._id} className="w-[272px] shrink-0 snap-start">
                <PropertyCard property={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Active Roommates */}
      {roommates.length > 0 && (
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Active Roommate Needs
            </h2>
            <Link
              to="/roommates"
              className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-600"
            >
              See all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {roommates.slice(0, 3).map((f) => (
              <FlatmateCard key={f._id} profile={f} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

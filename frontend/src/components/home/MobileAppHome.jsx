import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Users,
  ArrowRightLeft,
  ArrowRight,
  MapPin,
  Heart,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AppFiltersSheet } from '../common/AppFiltersSheet';

const QUICK_CITIES = ['Delhi NCR', 'Gurugram', 'Noida'];

const TOP_SOCIETIES = [
  {
    name: 'DLF Phase 3',
    city: 'Gurugram',
    image:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Sector 56',
    city: 'Gurugram',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Mukherjee Nagar',
    city: 'Delhi NCR',
    image:
      'https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Sector 62',
    city: 'Noida',
    image:
      'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=700&q=80',
  },
];

export function MobileAppHome({
  city,
  setCity,
  query,
  setQuery,
  handleSearch,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [likedSocieties, setLikedSocieties] = useState({});

  const firstName = user?.fullName?.split(' ')[0];

  const toggleSocietyLike = (e, name) => {
    e.preventDefault();
    e.stopPropagation();
    setLikedSocieties((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleApplyFilters = (applied) => {
    const params = new URLSearchParams();
    if (city && city !== 'All') params.set('city', city);
    if (applied.radiusKm) params.set('radiusKm', applied.radiusKm);
    if (applied.propertyType && applied.propertyType !== 'All') {
      params.set('propertyType', applied.propertyType);
    }
    if (applied.maxRent) params.set('maxRent', applied.maxRent);
    const qs = params.toString();
    navigate(qs ? `/room-transfer?${qs}` : '/room-transfer');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 pb-6 pt-2">
      {/* Greeting */}
      <div>
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white">
          {firstName ? `Hi, ${firstName} 👋` : 'Hi, there 👋'}
        </h1>
        <p className="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          Find your perfect roommate
        </p>
      </div>

      {/* Search Bar + Green Filter Trigger */}
      <form onSubmit={handleSearch} className="flex items-center gap-2.5">
        <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-slate-900">
          <Search className="h-4.5 w-4.5 shrink-0 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city, sector..."
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          aria-label="Open filters"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0D9458] text-white shadow-sm transition active:scale-95 hover:bg-[#0A7B48]"
        >
          <SlidersHorizontal className="h-5 w-5" />
        </button>
      </form>

      {/* 3 City Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {QUICK_CITIES.map((c) => {
          const active = city === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setCity(active ? 'All' : c)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[#0D9458] bg-[#E8F7EF] text-[#0D9458] dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-slate-200/90 bg-white text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <MapPin className="h-3 w-3 text-[#0D9458]" />
              {c}
            </button>
          );
        })}
      </div>

      {/* 2 Soft Mint Gradient Action Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          to={city !== 'All' ? `/roommates?city=${encodeURIComponent(city)}` : '/roommates'}
          className="flex min-h-[144px] flex-col justify-between rounded-2xl border border-emerald-100/90 bg-gradient-to-b from-[#E5F6EC] to-[#F5FCF8] p-4 shadow-[0_2px_12px_-4px_rgba(13,148,88,0.12)] transition active:scale-[0.98] dark:border-emerald-900/60 dark:from-emerald-950/50 dark:to-slate-900"
        >
          <Users className="h-6 w-6 text-[#0D9458] dark:text-emerald-400" strokeWidth={2.1} />
          <div className="mt-3">
            <p className="text-[15px] font-extrabold leading-snug text-slate-900 dark:text-white">
              Find
              <br />
              Roommates
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Match &amp; Chat
              </span>
              <ArrowRight className="h-4 w-4 text-[#0D9458] dark:text-emerald-400" />
            </div>
          </div>
        </Link>

        <Link
          to={city !== 'All' ? `/room-transfer?city=${encodeURIComponent(city)}` : '/room-transfer'}
          className="flex min-h-[144px] flex-col justify-between rounded-2xl border border-emerald-100/90 bg-gradient-to-b from-[#E5F6EC] to-[#F5FCF8] p-4 shadow-[0_2px_12px_-4px_rgba(13,148,88,0.12)] transition active:scale-[0.98] dark:border-emerald-900/60 dark:from-emerald-950/50 dark:to-slate-900"
        >
          <ArrowRightLeft className="h-6 w-6 text-[#0D9458] dark:text-emerald-400" strokeWidth={2.1} />
          <div className="mt-3">
            <p className="text-[15px] font-extrabold leading-snug text-slate-900 dark:text-white">
              Room Transfer
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Zero Brokerage
              </span>
              <ArrowRight className="h-4 w-4 text-[#0D9458] dark:text-emerald-400" />
            </div>
          </div>
        </Link>
      </div>

      {/* Top Societies */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            Top Societies
          </h2>
          <Link
            to="/roommates"
            className="text-xs font-bold text-[#0D9458] hover:opacity-80"
          >
            See all &gt;
          </Link>
        </div>

        <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
          {TOP_SOCIETIES.map((soc) => {
            const liked = Boolean(likedSocieties[soc.name]);
            return (
              <Link
                key={soc.name}
                to={`/roommates?city=${encodeURIComponent(soc.city)}&q=${encodeURIComponent(soc.name)}`}
                className="w-[calc(50%-6px)] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] transition active:scale-[0.98] dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative h-24 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={soc.image}
                    alt={soc.name}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => toggleSocietyLike(e, soc.name)}
                    aria-label={`Save ${soc.name}`}
                    className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition ${
                      liked ? 'bg-[#0D9458] text-white' : 'bg-white/95 text-slate-600'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <div className="px-3 py-2.5">
                  <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                    {soc.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-slate-500">
                    <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                    {soc.city}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <AppFiltersSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        onApply={handleApplyFilters}
      />
    </div>
  );
}

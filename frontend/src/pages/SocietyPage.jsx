import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Building,
  MapPin,
  ShieldCheck,
  Users,
  ArrowRightLeft,
  IndianRupee,
  Layers,
  ArrowLeft,
} from 'lucide-react';
import { societyApi } from '../services/api';
import { formatINR } from '../data/indianCities';
import { FlatmateCard } from '../components/flatmates/FlatmateCard';
import { PropertyCard } from '../components/flats/PropertyCard';
import { SkeletonCard } from '../components/common/SkeletonCard';

export function SocietyPage() {
  const { idOrKey } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [blockFilter, setBlockFilter] = useState('');
  const [professionFilter, setProfessionFilter] = useState('All');

  const loadSociety = useCallback(async () => {
    setLoading(true);
    try {
      const res = await societyApi.details(idOrKey, {
        ...(blockFilter ? { block: blockFilter } : {}),
        ...(professionFilter !== 'All' ? { profession: professionFilter } : {}),
      });
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [idOrKey, blockFilter, professionFilter]);

  useEffect(() => {
    loadSociety();
  }, [loadSociety]);

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!data?.society) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Society not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This society is not in our verified database yet.
        </p>
        <Link
          to="/dashboard"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const { society, analytics, roommates, transfers } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
        <Link
          to="/roommates"
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300"
        >
          <Users className="h-3.5 w-3.5" /> Explore All Societies →
        </Link>
      </div>

      {/* Society Header & Real Analytics */}
      <div className="animate-fade-up rounded-3xl border border-brand-200 bg-gradient-to-r from-brand-50 via-white to-emerald-50 p-6 shadow-soft sm:p-8 dark:border-brand-800 dark:from-slate-900 dark:to-brand-950">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                <Building className="h-3.5 w-3.5" /> Society Intelligence
              </span>
              {society.verificationStatus === 'verified' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified Society
                </span>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
              {society.societyName}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
              <MapPin className="h-4 w-4 text-brand-600" />
              {[society.sector || society.locality, society.city, society.state]
                .filter(Boolean)
                .join(', ')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Users className="h-3.5 w-3.5 text-brand-600" /> Roommates
              </p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                {analytics.totalRoommates}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <ArrowRightLeft className="h-3.5 w-3.5 text-brand-600" /> Active Transfers
              </p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                {analytics.totalActiveTransfers}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Layers className="h-3.5 w-3.5 text-brand-600" /> Blocks
              </p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                {society.blocks?.length || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <IndianRupee className="h-3.5 w-3.5 text-brand-600" /> Avg Rent
              </p>
              {analytics.hasEnoughRentData ? (
                <p className="mt-1 text-lg font-extrabold text-brand-700 dark:text-brand-400">
                  {formatINR(analytics.averageListedRent)}
                </p>
              ) : (
                <p className="mt-1 text-[11px] font-semibold text-slate-400">
                  Need 2+ listings ({analytics.rentSampleCount})
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Real Block & Profession Filters */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-brand-200/60 pt-4 dark:border-brand-800/60">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500">Blocks:</span>
            <button
              type="button"
              onClick={() => setBlockFilter('')}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                !blockFilter
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              All Blocks
            </button>
            {(society.blocks || []).map((blk) => (
              <button
                key={blk}
                type="button"
                onClick={() => setBlockFilter(blk)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  blockFilter === blk
                    ? 'bg-brand-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {blk}
              </button>
            ))}
          </div>

          <select
            value={professionFilter}
            onChange={(e) => setProfessionFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="All">All Professions</option>
            <option value="Student">Student</option>
            <option value="Working Professional">Working Professional</option>
            <option value="Freelancer">Freelancer</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Roommates Section */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Available Roommates in {society.societyName} ({roommates.length})
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {roommates.length === 0 ? (
            <p className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              No active roommates match these block/profession filters right now.
            </p>
          ) : (
            roommates.map((r) => <FlatmateCard key={r._id} profile={r} />)
          )}
        </div>
      </section>

      {/* Active Room Transfers Section */}
      <section className="mt-12">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Active Room Transfers in {society.societyName} ({transfers.length})
        </h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {transfers.length === 0 ? (
            <p className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              No active room transfer listings in this society right now.
            </p>
          ) : (
            transfers.map((p) => <PropertyCard key={p._id} property={p} />)
          )}
        </div>
      </section>
    </div>
  );
}

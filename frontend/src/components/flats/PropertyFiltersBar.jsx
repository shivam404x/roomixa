import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  POPULAR_COLLEGES,
  PROPERTY_TYPES,
  SHARING_TYPES,
} from '../../data/indianCities';
import { CityCombobox } from '../common/CityCombobox';

export function PropertyFiltersBar({ filters, onChange, onReset, hideCategory = false }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5 dark:border-slate-800 dark:bg-slate-900">
      {/* Primary Search Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            value={filters.q}
            onChange={(e) => onChange('q', e.target.value)}
            placeholder="Search locality, sector, society, college..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <CityCombobox
          allowAll
          value={filters.city}
          onChange={(cityName) => onChange('city', cityName)}
          placeholder="All Indian Cities"
          inputClassName="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm font-medium focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
        />

        <input
          value={filters.locality}
          onChange={(e) => onChange('locality', e.target.value)}
          placeholder="Sector / Locality (e.g. Sector 62)"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {expanded ? 'Hide Filters' : 'Advanced Filters'}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-500 hover:text-brand-600 dark:border-slate-700"
            title="Reset filters"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      {expanded && (
        <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
              College / University
            </label>
            <input
              list="college-filter-list"
              value={filters.college}
              onChange={(e) => onChange('college', e.target.value)}
              placeholder="e.g. IIT Delhi, Amity, NIFT..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <datalist id="college-filter-list">
              {POPULAR_COLLEGES.map((col) => (
                <option key={col} value={col} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
              Society / Apartment
            </label>
            <input
              value={filters.societyName}
              onChange={(e) => onChange('societyName', e.target.value)}
              placeholder="e.g. Purva, Clover Park..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
              Block / Tower
            </label>
            <input
              value={filters.blockNumber}
              onChange={(e) => onChange('blockNumber', e.target.value)}
              placeholder="e.g. Block C, Tower A..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
                Min Budget (₹)
              </label>
              <input
                type="number"
                value={filters.minRent}
                onChange={(e) => onChange('minRent', e.target.value)}
                placeholder="5000"
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
                Max Budget (₹)
              </label>
              <input
                type="number"
                value={filters.maxRent}
                onChange={(e) => onChange('maxRent', e.target.value)}
                placeholder="25000"
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
              Room / Flat Type
            </label>
            <select
              value={filters.propertyType}
              onChange={(e) => onChange('propertyType', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">All Property Types</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
              Sharing Type
            </label>
            <select
              value={filters.sharingType}
              onChange={(e) => onChange('sharingType', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="All">Any Sharing</option>
              {SHARING_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
              Gender Preference
            </label>
            <select
              value={filters.preferredGender}
              onChange={(e) => onChange('preferredGender', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Any">Any Gender</option>
              <option value="Male">Male Only</option>
              <option value="Female">Female Only</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-400">
              Available By Date
            </label>
            <input
              type="date"
              value={filters.availableBefore}
              onChange={(e) => onChange('availableBefore', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          {!hideCategory && (
            <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={Boolean(filters.verifiedOnly)}
                  onChange={(e) => onChange('verifiedOnly', e.target.checked)}
                  className="h-4 w-4 rounded accent-brand-600"
                />
                Show Verified Properties Only
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

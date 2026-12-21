import { useEffect, useState } from 'react';
import { ArrowLeft, Home, BedDouble, Building, Building2 } from 'lucide-react';

const DISTANCE_OPTIONS = [
  { value: '1', label: '1 km' },
  { value: '3', label: '3 km' },
  { value: '5', label: '5 km' },
  { value: '10', label: '10 km' },
];

const TYPE_OPTIONS = [
  { value: 'All', label: 'Any', icon: Home },
  { value: '1RK', label: '1 RK', icon: BedDouble },
  { value: '1BHK', label: '1 BHK', icon: Building },
  { value: '2BHK', label: '2 BHK+', icon: Building2 },
];

export function AppFiltersSheet({
  open,
  onClose,
  initialFilters = {},
  onApply,
  onReset,
}) {
  const [radiusKm, setRadiusKm] = useState(String(initialFilters.radiusKm || '1'));
  const [propertyType, setPropertyType] = useState(initialFilters.propertyType || 'All');
  const [maxRent, setMaxRent] = useState(Number(initialFilters.maxRent || 8000));

  useEffect(() => {
    if (!open) return;
    setRadiusKm(String(initialFilters.radiusKm || '1'));
    setPropertyType(initialFilters.propertyType || 'All');
    setMaxRent(Number(initialFilters.maxRent || 8000));
  }, [open, initialFilters.radiusKm, initialFilters.propertyType, initialFilters.maxRent]);

  if (!open) return null;

  const formatShortPrice = (val) => {
    const num = Number(val || 0);
    if (num >= 1000) return `₹${Math.round(num / 1000)}k`;
    return `₹${num}`;
  };

  const handleReset = () => {
    setRadiusKm('');
    setPropertyType('All');
    setMaxRent(15000);
    onReset?.();
  };

  const handleApply = () => {
    onApply?.({
      radiusKm,
      propertyType,
      maxRent: maxRent >= 50000 ? '' : String(maxRent),
    });
    onClose?.();
  };

  const pct = Math.min(100, Math.max(0, ((maxRent - 2000) / (50000 - 2000)) * 100));

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white pt-[env(safe-area-inset-top)] dark:bg-slate-950">
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2.5 text-slate-900 dark:text-white"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="text-lg font-extrabold tracking-tight">Filters</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="text-sm font-bold text-[#137AE5] hover:opacity-80"
        >
          Reset
        </button>
      </header>

      {/* Body */}
      <div className="flex-1 space-y-7 overflow-y-auto px-5 py-6">
        {/* Distance */}
        <section>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Distance</h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {DISTANCE_OPTIONS.map((opt) => {
              const active = String(radiusKm) === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRadiusKm(active ? '' : opt.value)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-[#137AE5] text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Type */}
        <section>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Type</h2>
          <div className="mt-3 grid grid-cols-4 gap-2.5">
            {TYPE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = propertyType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPropertyType(opt.value)}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border py-3.5 transition ${
                    active
                      ? 'border-[#137AE5] bg-[#EBF4FE] text-[#137AE5] dark:bg-sky-950/50 dark:text-sky-300'
                      : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${active && opt.value === 'All' ? 'text-[#13A161]' : ''}`}
                    strokeWidth={active ? 2.2 : 1.8}
                  />
                  <span className="text-[11px] font-bold">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Price Range */}
        <section>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Price Range</h2>
          <p className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-200">
            ₹0 – {formatShortPrice(maxRent)}
          </p>

          <div className="relative mt-4 flex items-center">
            <div className="relative h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="absolute left-0 top-0 h-1.5 rounded-full bg-[#137AE5]"
                style={{ width: `${pct}%` }}
              />
              <span className="absolute -top-1.5 left-0 h-4 w-4 rounded-full bg-[#137AE5] shadow" />
            </div>
            <input
              type="range"
              min={2000}
              max={50000}
              step={1000}
              value={maxRent}
              onChange={(e) => setMaxRent(Number(e.target.value))}
              aria-label="Maximum monthly rent"
              className="absolute inset-0 h-6 w-full cursor-pointer opacity-0"
            />
            <span
              className="pointer-events-none absolute -top-1.5 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white bg-[#137AE5] shadow"
              style={{ left: `${pct}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-400">
            <span>₹2k</span>
            <span>₹25k</span>
            <span>₹50k+</span>
          </div>
        </section>
      </div>

      {/* Bottom Sticky Apply Button */}
      <div className="border-t border-slate-100 bg-white px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-950">
        <button
          type="button"
          onClick={handleApply}
          className="w-full rounded-2xl bg-[#137AE5] py-3.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.99] hover:bg-[#0D67C8]"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}

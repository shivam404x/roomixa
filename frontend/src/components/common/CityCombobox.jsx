import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, MapPin, Plus, Check } from 'lucide-react';
import { INDIAN_CITIES } from '../../data/indianCities';

export function CityCombobox({
  value = '',
  onChange,
  allowAll = false,
  stateFilter = '',
  required = false,
  placeholder = 'Search any city in India...',
  className = '',
  inputClassName = '',
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(value === 'All' ? '' : value || '');
  const boxRef = useRef(null);

  useEffect(() => {
    setSearch(value === 'All' ? '' : value || '');
  }, [value]);

  useEffect(() => {
    const onOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
        setSearch(value === 'All' ? '' : value || '');
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [value]);

  const orderedCities = useMemo(() => {
    const sf = (stateFilter || '').trim().toLowerCase();
    if (!sf) return INDIAN_CITIES;
    const inState = INDIAN_CITIES.filter((c) => c.state.toLowerCase() === sf);
    const others = INDIAN_CITIES.filter((c) => c.state.toLowerCase() !== sf);
    return [...inState, ...others];
  }, [stateFilter]);

  const trimmed = search.trim();
  const filtered = useMemo(() => {
    if (!trimmed || (value && trimmed.toLowerCase() === value.toLowerCase() && open && trimmed === value)) {
      return orderedCities;
    }
    const q = trimmed.toLowerCase();
    return orderedCities.filter(
      (c) => c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
    );
  }, [orderedCities, trimmed, value, open]);

  const exactMatch = INDIAN_CITIES.some(
    (c) => c.name.toLowerCase() === trimmed.toLowerCase()
  );

  const pickCity = (cityName, cityState) => {
    setSearch(cityName === 'All' ? '' : cityName);
    setOpen(false);
    onChange(cityName, cityState);
  };

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
        <input
          type="text"
          required={required}
          value={open ? search : value === 'All' ? '' : value || ''}
          onFocus={() => {
            setOpen(true);
            setSearch('');
          }}
          onChange={(e) => {
            setSearch(e.target.value);
            setOpen(true);
          }}
          placeholder={allowAll && (!value || value === 'All') ? 'All Indian Cities' : placeholder}
          className={
            inputClassName ||
            'w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800'
          }
          autoComplete="off"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            setOpen((o) => {
              const next = !o;
              if (next) setSearch('');
              return next;
            });
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
          aria-label="Toggle cities"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-1 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {allowAll && (
            <button
              type="button"
              onClick={() => pickCity('All', '')}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold transition ${
                value === 'All' || !value
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                  : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span>All Indian Cities</span>
              {(value === 'All' || !value) && <Check className="h-3.5 w-3.5 text-brand-600" />}
            </button>
          )}

          {filtered.map((c) => {
            const active = (value || '').toLowerCase() === c.name.toLowerCase();
            return (
              <button
                key={`${c.name}-${c.state}`}
                type="button"
                onClick={() => pickCity(c.name, c.state)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                  active
                    ? 'bg-brand-50 font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                    : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate font-semibold">{c.name}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-slate-400">
                  {c.state}
                  {active && <Check className="h-3.5 w-3.5 text-brand-600" />}
                </span>
              </button>
            );
          })}

          {trimmed && !exactMatch && (
            <button
              type="button"
              onClick={() => pickCity(trimmed, stateFilter || '')}
              className="mt-1 flex w-full items-center gap-1.5 rounded-lg border-t border-slate-100 bg-brand-50/70 px-3 py-2 text-left text-xs font-bold text-brand-700 hover:bg-brand-100 dark:border-slate-800 dark:bg-brand-950/40 dark:text-brand-300"
            >
              <Plus className="h-3.5 w-3.5" />
              Use &ldquo;{trimmed}&rdquo;
            </button>
          )}

          {filtered.length === 0 && !trimmed && (
            <p className="px-3 py-2 text-xs text-slate-400">Type any Indian city name...</p>
          )}
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  LocateFixed,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
  Plus,
  Building,
  Check,
} from 'lucide-react';
import { INDIAN_CITIES, INDIAN_STATES, getLocalitiesForCity } from '../../data/indianCities';
import { matchApi } from '../../services/api';
import { detectBrowserLocation } from '../../utils/geolocation';
import { CityCombobox } from './CityCombobox';

export function LocationSelector({
  value,
  onChange,
  showFloor = true,
  requireSocietyAndBlock = false,
}) {
  const [detecting, setDetecting] = useState(false);
  const [gpsStatus, setGpsStatus] = useState(null);
  const [societies, setSocieties] = useState([]);
  const [societyDropdownOpen, setSocietyDropdownOpen] = useState(false);
  const societyBoxRef = useRef(null);

  useEffect(() => {
    matchApi
      .locations({ city: value.city || 'All', sector: value.sector || '' })
      .then((res) => setSocieties(res.data.societies || []))
      .catch(() => setSocieties([]));
  }, [value.city, value.sector]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (societyBoxRef.current && !societyBoxRef.current.contains(e.target)) {
        setSocietyDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const selectedSocietyObj = societies.find(
    (s) => s.societyName.toLowerCase() === (value.societyName || '').trim().toLowerCase()
  );
  const sectorSuggestions = getLocalitiesForCity(value.city);

  const societySearch = (value.societyName || '').trim();
  const filteredSocieties = societies.filter((s) =>
    !societySearch
      ? true
      : s.societyName.toLowerCase().includes(societySearch.toLowerCase()) ||
        (s.sector || '').toLowerCase().includes(societySearch.toLowerCase())
  );
  const exactSocietyMatch = societies.some(
    (s) => s.societyName.toLowerCase() === societySearch.toLowerCase()
  );

  const handleGpsDetect = async () => {
    setDetecting(true);
    setGpsStatus(null);
    const result = await detectBrowserLocation();
    setDetecting(false);

    if (!result.ok) {
      setGpsStatus({ type: 'warning', text: result.error });
      return;
    }

    const next = {
      ...value,
      latitude: result.latitude,
      longitude: result.longitude,
      locationAccuracy: result.locationAccuracy,
      lastLocationUpdatedAt: result.lastLocationUpdatedAt,
      coordinates: { lat: result.latitude, lng: result.longitude },
    };

    if (result.location) {
      if (result.location.country) next.country = result.location.country;
      if (result.location.state) next.state = result.location.state;
      if (result.location.city) next.city = result.location.city;
      if (result.location.sector) {
        next.sector = result.location.sector;
        next.locality = result.location.locality || result.location.sector;
      }
      setGpsStatus({
        type: 'success',
        text: `GPS detected (±${Math.round(result.locationAccuracy || 0)}m): ${
          next.sector ? `${next.sector}, ` : ''
        }${next.city || 'Location saved'}. Confirm your Society & Block below.`,
      });
    } else {
      setGpsStatus({
        type: 'success',
        text: `GPS coordinates captured (${result.latitude}, ${result.longitude}). Select City, Sector, Society & Block below.`,
      });
    }
    onChange(next);
  };

  const updateField = (field, val) => {
    const next = { ...value, [field]: val };
    if (field === 'city') {
      const cityMeta = INDIAN_CITIES.find((c) => c.name === val);
      if (cityMeta?.state) next.state = cityMeta.state;
      next.sector = '';
      next.locality = '';
    }
    if (field === 'sector') {
      next.locality = val;
    }
    onChange(next);
  };

  const selectSociety = (soc) => {
    const next = {
      ...value,
      societyName: soc.societyName,
    };
    if (soc.city && !value.city) next.city = soc.city;
    if (soc.sector && !value.sector) {
      next.sector = soc.sector;
      next.locality = soc.sector;
    }
    onChange(next);
    setSocietyDropdownOpen(false);
  };

  const addCustomSociety = () => {
    const trimmed = societySearch.replace(/\s+/g, ' ');
    if (!trimmed) return;
    onChange({ ...value, societyName: trimmed });
    setSocietyDropdownOpen(false);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/50">
      {/* Optional Browser GPS Detection Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Location &amp; Society Details
          </p>
          <p className="text-xs text-slate-500">
            Use browser GPS (optional) or choose manually below.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGpsDetect}
          disabled={detecting}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-700 shadow-sm transition hover:bg-brand-50 disabled:opacity-60 dark:border-brand-800 dark:bg-slate-800 dark:text-brand-300"
        >
          {detecting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LocateFixed className="h-3.5 w-3.5" />
          )}
          {detecting ? 'Detecting GPS...' : 'Auto-Detect GPS (Optional)'}
        </button>
      </div>

      {gpsStatus && (
        <div
          className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
            gpsStatus.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
              : 'bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
          }`}
        >
          {gpsStatus.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          )}
          <span>{gpsStatus.text}</span>
        </div>
      )}

      {/* Country, State, City */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Country *
          </label>
          <input
            required
            value={value.country || 'India'}
            onChange={(e) => updateField('country', e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            State
          </label>
          <input
            list="flatmate-states"
            value={value.state || ''}
            onChange={(e) => updateField('state', e.target.value)}
            placeholder="e.g. Haryana, Delhi, Karnataka"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <datalist id="flatmate-states">
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            City *
          </label>
          <CityCombobox
            required
            value={value.city || ''}
            stateFilter={value.state || ''}
            onChange={(cityName, cityState) => {
              const next = {
                ...value,
                city: cityName,
                sector: '',
                locality: '',
              };
              if (cityState) next.state = cityState;
              onChange(next);
            }}
            placeholder="Search any city (Patna, Kota, Noida...)"
          />
        </div>
      </div>

      {/* Sector / Locality & Searchable/Creatable Society Combobox */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Sector / Locality *
          </label>
          <input
            required
            list="flatmate-sectors"
            value={value.sector || value.locality || ''}
            onChange={(e) => updateField('sector', e.target.value)}
            placeholder="e.g. Sector 69, HSR Layout, Hauz Khas"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <datalist id="flatmate-sectors">
            {sectorSuggestions.map((sec) => (
              <option key={sec} value={sec} />
            ))}
          </datalist>
        </div>

        <div ref={societyBoxRef} className="relative">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Society / Apartment Name {requireSocietyAndBlock ? '*' : ''}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              required={requireSocietyAndBlock}
              value={value.societyName || ''}
              onFocus={() => setSocietyDropdownOpen(true)}
              onChange={(e) => {
                updateField('societyName', e.target.value);
                setSocietyDropdownOpen(true);
              }}
              placeholder="Search or add society (e.g. M3M Marina)"
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              autoComplete="off"
            />
          </div>

          {societyDropdownOpen && (
            <div className="absolute left-0 right-0 z-30 mt-1 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              {filteredSocieties.map((s) => {
                const isSelected =
                  s.societyName.toLowerCase() === societySearch.toLowerCase();
                return (
                  <button
                    key={s.societyKey}
                    type="button"
                    onClick={() => selectSociety(s)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'bg-brand-50 font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Building className="h-3.5 w-3.5 text-brand-600" />
                      <span>
                        {s.societyName}
                        {s.sector ? (
                          <span className="ml-1 text-slate-400">({s.sector})</span>
                        ) : null}
                      </span>
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-brand-600" />}
                  </button>
                );
              })}

              {societySearch && !exactSocietyMatch && (
                <button
                  type="button"
                  onClick={addCustomSociety}
                  className="mt-0.5 flex w-full items-center gap-2 rounded-lg border border-dashed border-brand-300 bg-brand-50/60 px-3 py-2 text-left text-xs font-bold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add &ldquo;{societySearch}&rdquo; as Society / Apartment
                </button>
              )}

              {filteredSocieties.length === 0 && !societySearch && (
                <p className="px-3 py-2 text-xs text-slate-400">
                  Type a society or apartment name to search or add...
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Block Number & Optional Floor Number */}
      <div className={`grid gap-3 ${showFloor ? 'sm:grid-cols-2' : 'sm:grid-cols-1'}`}>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Block Number {requireSocietyAndBlock ? '*' : ''}
          </label>
          <input
            required={requireSocietyAndBlock}
            list="flatmate-blocks"
            value={value.block || ''}
            onChange={(e) => updateField('block', e.target.value)}
            placeholder="e.g. Block C, Tower A"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <datalist id="flatmate-blocks">
            {(selectedSocietyObj?.blocks || ['Block A', 'Block B', 'Block C', 'Tower A']).map(
              (blk) => (
                <option key={blk} value={blk} />
              )
            )}
          </datalist>
        </div>

        {showFloor && (
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
              Floor Number (Optional)
            </label>
            <input
              value={value.floor || ''}
              onChange={(e) => updateField('floor', e.target.value)}
              placeholder="e.g. 3rd Floor"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Bell, BellOff, BookmarkPlus, Trash2 } from 'lucide-react';
import { alertApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function SavedSearchPanel({
  targetType,
  currentFilters,
  onApplySearch,
}) {
  const { user } = useAuth();
  const toast = useToast();
  const [searches, setSearches] = useState([]);
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!user) return;
    alertApi
      .listSavedSearches()
      .then((res) =>
        setSearches((res.data.searches || []).filter((s) => s.targetType === targetType))
      )
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, [user?._id, targetType]);

  if (!user) return null;

  const handleSaveCurrent = async () => {
    setSaving(true);
    try {
      const payload = {
        targetType,
        city: currentFilters.city === 'All' ? '' : currentFilters.city || '',
        sector: currentFilters.sector || currentFilters.locality || '',
        societyName: currentFilters.societyName || '',
        block: currentFilters.block || currentFilters.blockNumber || '',
        budgetMin: currentFilters.budgetMin || currentFilters.minRent || null,
        budgetMax: currentFilters.budgetMax || currentFilters.maxRent || null,
        profession: currentFilters.profession || '',
        roomSharingPreference:
          currentFilters.roomSharingPreference || currentFilters.sharingType || '',
        preferredGender: currentFilters.gender || currentFilters.preferredGender || '',
        alertEnabled: true,
      };
      const { data } = await alertApi.createSavedSearch(payload);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save search alert.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await alertApi.toggleSavedSearch(id);
      load();
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id) => {
    try {
      await alertApi.deleteSavedSearch(id);
      setSearches((prev) => prev.filter((s) => s._id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleSaveCurrent}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 font-bold text-brand-700 hover:bg-brand-100 dark:bg-brand-950/60 dark:text-brand-300"
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Search & Get Alerts'}
        </button>

        {searches.map((s) => (
          <div
            key={s._id}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 pl-3 pr-1.5 py-1 dark:border-slate-700 dark:bg-slate-800"
          >
            <button
              type="button"
              onClick={() => onApplySearch(s)}
              className="font-semibold text-slate-700 hover:text-brand-600 dark:text-slate-200"
              title="Apply saved search filters"
            >
              {s.name}
              {s.budgetMax ? ` (≤₹${Number(s.budgetMax).toLocaleString('en-IN')})` : ''}
            </button>
            <button
              type="button"
              onClick={() => handleToggle(s._id)}
              className="p-0.5 text-slate-400 hover:text-brand-600"
              title={s.alertEnabled ? 'Mute alert' : 'Enable alert'}
            >
              {s.alertEnabled ? (
                <Bell className="h-3 w-3 text-brand-600" />
              ) : (
                <BellOff className="h-3 w-3" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleDelete(s._id)}
              className="p-0.5 text-slate-400 hover:text-rose-600"
              title="Remove saved search"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
      {searches.length === 0 && (
        <span className="text-[11px] text-slate-400">
          Save filters above to receive instant alerts when matching listings appear.
        </span>
      )}
    </div>
  );
}

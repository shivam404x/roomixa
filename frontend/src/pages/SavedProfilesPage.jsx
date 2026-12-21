import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Heart } from 'lucide-react';
import { userApi, resolveMediaUrl } from '../services/api';
import { FlatmateCard } from '../components/flatmates/FlatmateCard';
import { PropertyCard } from '../components/flats/PropertyCard';
import { CompactTransferCard } from '../components/flats/CompactTransferCard';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { EmptyState } from '../components/common/EmptyState';
import { useAppMode } from '../utils/appMode';

export function SavedProfilesPage() {
  const isApp = useAppMode();
  const [tab, setTab] = useState('listings');
  const [profiles, setProfiles] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([userApi.getSavedProperties(), userApi.getSaved()])
      .then(([propRes, profRes]) => {
        setProperties(propRes.data.properties || []);
        setProfiles(profRes.data.profiles || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleRemoveRoommate = async (id) => {
    try {
      await userApi.toggleSave(id);
      setProfiles((prev) => prev.filter((item) => item._id !== id));
    } catch {
      // ignore
    }
  };

  if (isApp) {
    return (
      <div className="mx-auto max-w-2xl pb-6">
        {/* Underline Tabs: Rooms | Roommates */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setTab('listings')}
            className={`border-b-2 py-3 text-sm font-bold transition ${
              tab === 'listings'
                ? 'border-[#13A161] text-[#13A161]'
                : 'border-transparent text-slate-500'
            }`}
          >
            Rooms
          </button>
          <button
            type="button"
            onClick={() => setTab('profiles')}
            className={`border-b-2 py-3 text-sm font-bold transition ${
              tab === 'profiles'
                ? 'border-[#13A161] text-[#13A161]'
                : 'border-transparent text-slate-500'
            }`}
          >
            Roommates
          </button>
        </div>

        <div className="space-y-3 px-4 pt-4">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : tab === 'listings' ? (
            properties.length === 0 ? (
              <EmptyState
                icon={Bookmark}
                title="No saved rooms yet"
                action={
                  <Link
                    to="/room-transfer"
                    className="rounded-full bg-[#137AE5] px-5 py-2 text-xs font-bold text-white"
                  >
                    Browse Rooms
                  </Link>
                }
              />
            ) : (
              properties.map((p) => (
                <CompactTransferCard key={p._id} property={p} variant="view" />
              ))
            )
          ) : profiles.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No saved roommates yet"
              action={
                <Link
                  to="/roommates"
                  className="rounded-full bg-[#137AE5] px-5 py-2 text-xs font-bold text-white"
                >
                  Browse Roommates
                </Link>
              }
            />
          ) : (
            profiles.map((prof) => (
              <div
                key={prof._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <Link
                  to={`/roommates/${prof._id}`}
                  className="flex min-w-0 items-center gap-3"
                >
                  <img
                    src={
                      resolveMediaUrl(prof.avatar) ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        prof.fullName || 'U'
                      )}&background=0D9458&color=fff`
                    }
                    alt={prof.fullName}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        prof.fullName || 'U'
                      )}&background=0D9458&color=fff`;
                    }}
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                      {prof.fullName}
                    </p>
                    <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {prof.city || 'ROOMIXA'}
                    </p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => handleRemoveRoommate(prof._id)}
                  aria-label="Remove saved roommate"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500"
                >
                  <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
        Saved Favourites
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Your shortlisted rooms, student transfers, and compatible roommates.
      </p>

      <div className="mt-6 flex gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          onClick={() => setTab('listings')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'listings'
              ? 'bg-brand-600 text-white'
              : 'bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Saved Room Transfers ({properties.length})
        </button>
        <button
          onClick={() => setTab('profiles')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'profiles'
              ? 'bg-brand-600 text-white'
              : 'bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Saved Roommates ({profiles.length})
        </button>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : tab === 'listings' ? (
          properties.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No saved room transfers yet"
              description="Tap the bookmark button on any student room transfer to save it here."
              action={
                <Link
                  to="/room-transfer"
                  className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Browse Room Transfers
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {properties.map((p) => (
                <PropertyCard
                  key={p._id}
                  property={p}
                  initialSaved
                  onSaveToggle={(id, saved) => {
                    if (!saved) setProperties((prev) => prev.filter((item) => item._id !== id));
                  }}
                />
              ))}
            </div>
          )
        ) : profiles.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved roommates yet"
            description="Bookmark compatible roommate profiles to compare them later."
            action={
              <Link
                to="/roommates"
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Find Roommates
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {profiles.map((p) => (
              <FlatmateCard
                key={p._id}
                profile={p}
                onSaveToggle={(id, saved) => {
                  if (!saved) setProfiles((prev) => prev.filter((item) => item._id !== id));
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

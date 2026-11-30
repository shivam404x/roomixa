import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { userApi } from '../services/api';
import { FlatmateCard } from '../components/flatmates/FlatmateCard';
import { PropertyCard } from '../components/flats/PropertyCard';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { EmptyState } from '../components/common/EmptyState';

export function SavedProfilesPage() {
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

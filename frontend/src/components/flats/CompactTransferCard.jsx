import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, ArrowRight } from 'lucide-react';
import { formatINR } from '../../data/indianCities';
import { resolveMediaUrl, userApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const FALLBACK_ROOM_IMAGE =
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';

export function CompactTransferCard({ property, variant = 'view' }) {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const savedInUser = user?.savedProperties?.includes(property._id);
  const [isSaved, setIsSaved] = useState(Boolean(savedInUser));
  const [imgSrc, setImgSrc] = useState(
    resolveMediaUrl(property.images?.[0]?.url) || FALLBACK_ROOM_IMAGE
  );

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const { data } = await userApi.toggleSaveProperty(property._id);
      setIsSaved(data.isSaved);
      setUser?.((prev) =>
        prev ? { ...prev, savedProperties: data.savedProperties } : prev
      );
      toast.success(data.isSaved ? 'Saved' : 'Removed from saved');
    } catch {
      toast.error('Failed to update saved list.');
    }
  };

  const formattedType = String(property.propertyType || 'Room').replace(/(\d)(BHK|RK)/i, '$1 $2');
  const subtitleTag = property.furnishing || property.sharingType || 'Transfer';
  const heading = `${formattedType} | ${subtitleTag}`;

  const locationLabel = property.locality || property.societyName || property.city || 'Nearby';
  const distanceLabel = property.distanceInfo?.hasCoordinates ? property.distanceInfo.label : '';

  return (
    <Link
      to={`/flats/${property._id}`}
      className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-2.5 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.08)] transition active:scale-[0.99] dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Left Room Photo + Heart */}
      <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
        <img
          src={imgSrc}
          alt={property.title || heading}
          onError={() => setImgSrc(FALLBACK_ROOM_IMAGE)}
          className="h-full w-full object-cover"
        />
        <button
          type="button"
          onClick={handleSave}
          aria-label="Save room"
          className={`absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition ${
            isSaved
              ? 'bg-[#0D9458] text-white'
              : 'bg-white/95 text-slate-600 hover:text-[#0D9458]'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Right Details */}
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          <h3 className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
            {heading}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
            <span className="truncate">
              {locationLabel}
              {distanceLabel ? ` • ${distanceLabel}` : ''}
            </span>
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
            {formatINR(property.monthlyRent)}{' '}
            <span className="text-xs font-semibold text-slate-500">/-mo</span>
          </p>

          {variant === 'arrow' ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0D9458] text-white shadow-sm">
              <ArrowRight className="h-4 w-4" />
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-[#0D9458] px-4 py-1.5 text-xs font-bold text-white shadow-sm">
              View
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

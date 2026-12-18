import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  GraduationCap,
  Building,
  Layers,
  Calendar,
  Bookmark,
  MessageSquare,
  Flag,
  PhoneCall,
  Users,
  Edit3,
  Trash2,
} from 'lucide-react';
import { formatINR } from '../../data/indianCities';
import { resolveMediaUrl, userApi, messageApi, propertyApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  VerifiedStudentBadge,
  VerifiedPropertyBadge,
  RoomTransferBadge,
} from '../common/Badge';
import { ReportModal } from '../common/ReportModal';

export function PropertyCard({ property, initialSaved, onSaveToggle, onDeleted }) {
  const { user, setUser } = useAuth();
  const isOwner = Boolean(
    user?._id && (property.owner?._id === user._id || property.owner === user._id)
  );
  const toast = useToast();
  const navigate = useNavigate();

  const savedInUser = user?.savedProperties?.includes(property._id);
  const [isSaved, setIsSaved] = useState(
    initialSaved !== undefined ? initialSaved : Boolean(savedInUser)
  );
  const [reportOpen, setReportOpen] = useState(false);

  const coverImage =
    resolveMediaUrl(property.images?.[0]?.url) ||
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80';

  const ownerName = property.studentName || property.owner?.fullName || 'Verified Member';
  const ownerAvatar =
    resolveMediaUrl(property.owner?.avatar) ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(ownerName)}&background=059669&color=fff`;

  const isTransfer = property.listingCategory === 'room_transfer';
  const isVerifiedStudent =
    property.owner?.isStudentVerified ||
    (property.owner?.verificationStatus === 'verified' &&
      (property.owner?.professionStatus === 'Student' || Boolean(property.college)));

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
      setUser((prev) => (prev ? { ...prev, savedProperties: data.savedProperties } : prev));
      toast.success(data.isSaved ? 'Listing saved to favourites' : 'Removed from saved');
      onSaveToggle?.(property._id, data.isSaved);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update saved list.');
    }
  };

  const handleInAppChat = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    if (property.owner?._id === user._id) {
      navigate('/my-listings');
      return;
    }
    try {
      const res = await messageApi.startConversation(property.owner._id, property._id);
      navigate(`/messages?c=${res.data.conversation._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not open chat.');
    }
  };

  const handleWhatsApp = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Sign in with email or Gmail to contact students directly.');
      navigate('/login');
      return;
    }
    const rawDigits = (property.whatsappNumber || '').replace(/\D/g, '');
    if (!rawDigits) {
      handleInAppChat(e);
      return;
    }
    const phone = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
    const msg = encodeURIComponent(
      `Hi ${ownerName}, I saw your ${isTransfer ? 'Room Transfer' : 'listing'} "${property.title}" on ROOMIXA (${property.locality}, ${property.city}). Is it still available?`
    );
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900">
        {/* Top Photo + Badges */}
        <Link
          to={`/flats/${property._id}`}
          className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800"
        >
          <img
            src={coverImage}
            alt={property.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />

          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {isTransfer && <RoomTransferBadge />}
            <span className="rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-sm backdrop-blur-sm">
              {String(property.propertyType || 'Room').replace(/(\d)(BHK)/i, '$1 $2')} •{' '}
              {property.sharingType || property.occupancyType}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className={`absolute right-3 top-3 rounded-full p-2 shadow-sm backdrop-blur-sm transition ${
              isSaved
                ? 'bg-brand-600 text-white'
                : 'bg-white/90 text-slate-700 hover:text-brand-600'
            }`}
            title={isSaved ? 'Saved' : 'Save favourite listing'}
            aria-label="Save listing"
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <div className="absolute bottom-3 left-3 rounded-full bg-emerald-600/95 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            {Number(property.transferCommission) > 0
              ? `Tenant Commission: ${formatINR(property.transferCommission)} (≤₹1,500)`
              : '₹0 Broker Fee • Direct Transfer'}
          </div>

          <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-3 py-1 text-sm font-extrabold text-slate-900 shadow-sm dark:bg-slate-900/95 dark:text-white">
            {formatINR(property.monthlyRent)}
            <span className="text-[11px] font-medium text-slate-500">/mo</span>
          </div>
        </Link>

        {/* Body */}
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-1.5">
              {isVerifiedStudent && <VerifiedStudentBadge />}
              {property.isVerifiedProperty && <VerifiedPropertyBadge />}
            </div>

            {/* Title */}
            <Link to={`/flats/${property._id}`}>
              <h3 className="mt-2 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-brand-600 dark:text-white">
                {property.title}
              </h3>
            </Link>

            {/* Location + Distance + College */}
            <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
              <p className="flex min-w-0 items-center gap-1 truncate font-semibold text-brand-700 dark:text-brand-400">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {property.locality}, {property.city}
                </span>
              </p>
              {property.distanceInfo?.label && (
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {property.distanceInfo.hasCoordinates
                    ? property.distanceInfo.label
                    : property.distanceInfo.cityFallback || 'Distance unavailable'}
                </span>
              )}
            </div>

            {property.college && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                <GraduationCap className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                Near {property.college}
              </p>
            )}

            {/* Society / Block / Floor / Sharing Details */}
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] dark:bg-slate-800/70">
              <div>
                <span className="text-slate-400">Society / Apt</span>
                <p className="truncate font-semibold text-slate-800 dark:text-slate-200">
                  <Building className="mr-1 inline h-3 w-3 text-brand-600" />
                  {property.societyName || property.landmark || 'Direct Flat'}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Block & Floor</span>
                <p className="truncate font-semibold text-slate-800 dark:text-slate-200">
                  <Layers className="mr-1 inline h-3 w-3 text-brand-600" />
                  {[property.blockNumber, property.floorNumber].filter(Boolean).join(' • ') ||
                    `${property.availableRooms}/${property.totalRooms} rooms`}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Deposit</span>
                <p className="font-bold text-slate-900 dark:text-white">
                  {formatINR(property.securityDeposit)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Available From</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  <Calendar className="mr-1 inline h-3 w-3 text-brand-600" />
                  {new Date(property.availableFrom).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Student / Owner Footer + Contact Options */}
          <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
            <p className="mb-2 text-[10px] font-medium text-slate-400">
              * Final room transfer is subject to property owner approval.
            </p>
            <div className="flex items-center justify-between gap-2">
              <Link
                to={property.owner?._id ? `/flatmates/${property.owner._id}` : `/flats/${property._id}`}
                className="flex min-w-0 items-center gap-2"
              >
                <img
                  src={ownerAvatar}
                  alt={ownerName}
                  className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-brand-200"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                    {ownerName}
                  </p>
                  <p className="truncate text-[10px] text-slate-500">
                    {property.owner?.professionStatus
                      ? `${property.owner.professionStatus}${
                          property.owner.college
                            ? ` • ${property.owner.college}`
                            : property.owner.company
                            ? ` • ${property.owner.company}`
                            : ''
                        }`
                      : property.preferredGender === 'Any'
                      ? 'Any Gender'
                      : `${property.preferredGender} Only`}
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-1.5">
                {property.allowWhatsapp && (
                  <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                    title="WhatsApp Student Directly"
                  >
                    <PhoneCall className="h-3 w-3" />
                    WhatsApp
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleInAppChat}
                  className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-[11px] font-semibold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300"
                  title="In-App Chat"
                >
                  <MessageSquare className="h-3 w-3" />
                  Chat
                </button>
                {user && !isOwner && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setReportOpen(true);
                    }}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-rose-600 dark:border-slate-700"
                    title="Report listing"
                  >
                    <Flag className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {isOwner && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/60">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Your Room Transfer Post
                </span>
                <div className="flex items-center gap-1.5">
                  <Link
                    to={`/my-transfers?edit=${property._id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-brand-700"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!window.confirm('Delete this room transfer post?')) return;
                      try {
                        await propertyApi.remove(property._id);
                        toast.success('Room transfer post deleted.');
                        onDeleted?.(property._id);
                      } catch (err) {
                        toast.error(err.response?.data?.message || 'Could not delete post.');
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="property"
        targetId={property._id}
        targetLabel={property.title}
      />
    </>
  );
}

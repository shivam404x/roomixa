import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  GraduationCap,
  Bookmark,
  UserPlus,
  Check,
  Clock,
  MessageSquare,
  Phone,
  Edit3,
  Trash2,
} from 'lucide-react';
import { VerificationBadge } from '../common/Badge';
import { formatINR } from '../../data/indianCities';
import { resolveMediaUrl, connectionApi, userApi, messageApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/Modal';

export function FlatmateCard({
  profile,
  onStatusChange,
  onSaveToggle,
  onEditPost,
  onDeletePost,
}) {
  const { user, refreshMe } = useAuth();
  const isOwnPost = Boolean(user?._id && profile?._id === user._id);
  const toast = useToast();
  const navigate = useNavigate();

  const [connStatus, setConnStatus] = useState(profile.connectionStatus || 'none');
  const [isSaved, setIsSaved] = useState(Boolean(profile.isSaved));
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [introMessage, setIntroMessage] = useState(
    `Hi ${profile.fullName?.split(' ')[0] || 'there'}, our roommate preferences look like a great match!`
  );
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const { data } = await userApi.toggleSave(profile._id);
      setIsSaved(data.isSaved);
      toast.success(data.isSaved ? 'Profile saved to favourites' : 'Removed from saved');
      onSaveToggle?.(profile._id, data.isSaved);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update saved list.');
    }
  };

  const handleConnectClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setConnectModalOpen(true);
  };

  const handleQuickChat = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await messageApi.startConversation(profile._id);
      navigate(`/messages?c=${res.data.conversation._id}&share=1`);
    } catch {
      setConnectModalOpen(true);
    }
  };

  const submitConnection = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await connectionApi.send(profile._id, introMessage);
      setConnStatus(data.connectionStatus || 'pending_sent');
      toast.success(data.message || 'Connection request sent!');
      setConnectModalOpen(false);
      refreshMe?.();
      onStatusChange?.(profile._id, data.connectionStatus || 'pending_sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send request.');
    } finally {
      setLoading(false);
    }
  };

  const citySectorLine = [
    profile.city,
    profile.sector || profile.locality || profile.preferredLocalities?.[0],
  ]
    .filter(Boolean)
    .join(' • ');

  const societyBlockLine = [profile.societyName, profile.block].filter(Boolean).join(' • ');

  const distanceText = profile.distanceInfo?.label || 'Enable location to see distance';
  const needMeta =
    profile.userIntent === 'need_room'
      ? {
          label: 'Needs a Room',
          cls: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800',
        }
      : profile.userIntent === 'leaving_room'
      ? {
          label: 'Leaving Room / Transfer',
          cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',
        }
      : {
          label: 'Needs a Roommate',
          cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
        };

  return (
    <>
      <div className="animate-fade-up flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900">
        {/* Main Horizontal Row (Profile Photo on Left + Compact Info on Right) */}
        <div className="flex items-start gap-4">
          <Link to={`/roommates/${profile._id}`} className="shrink-0">
            <img
              src={
                resolveMediaUrl(profile.avatar) ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.fullName)}&background=0D9458&color=fff`
              }
              alt={profile.fullName}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  profile.fullName || 'U'
                )}&background=0D9458&color=fff`;
              }}
              className="h-24 w-24 rounded-xl bg-slate-100 object-cover ring-1 ring-slate-200 dark:ring-slate-700"
            />
          </Link>

          <div className="min-w-0 flex-1">
            {/* Name, Age, Verified & Match */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <Link
                  to={`/roommates/${profile._id}`}
                  className="truncate text-base font-bold text-slate-900 hover:text-brand-600 dark:text-white"
                >
                  {profile.fullName}
                  {profile.age ? `, ${profile.age}` : ''}
                </Link>
                <VerificationBadge status={profile.verificationStatus} size="xs" />
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${needMeta.cls}`}>
                  {needMeta.label}
                </span>
                {isOwnPost && (
                  <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    Your Post
                  </span>
                )}
              </div>

              {profile.compatibility && (
                profile.compatibility.score !== null && profile.compatibility.score !== undefined ? (
                  <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                    {profile.compatibility.score}% match
                  </span>
                ) : (
                  <span
                    title={profile.compatibility.reasons?.[0] || 'Complete profile to unlock match score'}
                    className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  >
                    Complete profile
                  </span>
                )
              )}
            </div>

            {/* Location: City • Sector, Society • Block, and Haversine Distance */}
            <div className="mt-1 space-y-0.5 text-xs">
              <p className="flex items-center gap-1 truncate text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{citySectorLine}</span>
              </p>
              {societyBlockLine && (
                profile.societyKey ? (
                  <Link
                    to={`/societies/${profile.societyKey}`}
                    className="block truncate pl-4 font-semibold text-brand-700 hover:underline dark:text-brand-300"
                  >
                    {societyBlockLine}
                  </Link>
                ) : (
                  <p className="truncate pl-4 font-medium text-slate-700 dark:text-slate-200">
                    {societyBlockLine}
                  </p>
                )
              )}
              <p
                className={`truncate pl-4 text-[11px] font-semibold ${
                  profile.distanceInfo?.status === 'ok'
                    ? 'text-brand-700 dark:text-brand-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {distanceText}
              </p>
            </div>

            {/* Student / Working Professional + Detailed College / Company */}
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-slate-600 dark:text-slate-300">
              <GraduationCap className="h-3.5 w-3.5 shrink-0 text-brand-600" />
              <span className="truncate">
                {profile.professionStatus}
                {profile.professionStatus === 'Student' && profile.college
                  ? ` • ${profile.college}${profile.course ? ` (${profile.course})` : ''}`
                  : profile.professionStatus === 'Working Professional' && profile.company
                  ? ` • ${profile.company}${profile.jobDesignation ? ` (${profile.jobDesignation})` : ''}`
                  : profile.freelanceField
                  ? ` • ${profile.freelanceField}`
                  : profile.organization
                  ? ` • ${profile.organization}`
                  : ''}
              </span>
            </p>

            {/* 3-Column Metrics Row (Rent / Looking for / Sharing) */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div>
                <p className="text-[11px] text-slate-400">Rent</p>
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  {formatINR(profile.budgetMin)}–{formatINR(profile.budgetMax)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Looking for</p>
                <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {profile.preferredGender || 'Any'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Sharing</p>
                <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {profile.roomSharingPreference && profile.roomSharingPreference !== 'Any'
                    ? profile.roomSharingPreference
                    : 'Room'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Thin Bottom Divider Footer */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
          <div className="min-w-0 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {profile.locationMatch?.matchLabel ? (
              <span className="font-semibold text-brand-700 dark:text-brand-400">
                {profile.locationMatch.matchLabel}
              </span>
            ) : (
              <span>
                {profile.foodPreference} • {profile.sleepSchedule}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isOwnPost ? (
              <>
                {onEditPost ? (
                  <button
                    type="button"
                    onClick={onEditPost}
                    className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                ) : (
                  <Link
                    to="/roommates?postNeed=1"
                    className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </Link>
                )}
                {onDeletePost && (
                  <button
                    type="button"
                    onClick={onDeletePost}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleQuickChat}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-700"
                  title="Contact / Request"
                  aria-label="Contact roommate"
                >
                  <Phone className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleQuickChat}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-700"
                  title="Chat"
                  aria-label="Chat with roommate"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                    isSaved
                      ? 'border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-800 dark:bg-brand-950/60'
                      : 'border-slate-200 text-slate-500 hover:border-brand-300 hover:text-brand-600 dark:border-slate-700'
                  }`}
                  title={isSaved ? 'Saved' : 'Save profile'}
                  aria-label="Save profile"
                >
                  <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                </button>

                {connStatus === 'accepted' ? (
                  <button
                    type="button"
                    onClick={handleQuickChat}
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    <MessageSquare className="h-3 w-3" /> Chat
                  </button>
                ) : connStatus === 'pending_sent' ? (
                  <button
                    disabled
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800"
                  >
                    <Clock className="h-3 w-3" /> Sent
                  </button>
                ) : connStatus === 'pending_received' ? (
                  <Link
                    to="/connections"
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    <Check className="h-3 w-3" /> Respond
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleConnectClick}
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    <UserPlus className="h-3 w-3" /> Connect
                  </button>
                )}

                <Link
                  to={`/roommates/${profile._id}`}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  View
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={connectModalOpen}
        onClose={() => setConnectModalOpen(false)}
        title={`Connect with ${profile.fullName}`}
        subtitle="Send a friendly intro note. Personal email/contact stays private until you connect."
      >
        <form onSubmit={submitConnection} className="space-y-4">
          <textarea
            rows={3}
            value={introMessage}
            onChange={(e) => setIntroMessage(e.target.value)}
            maxLength={400}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            placeholder="Introduce yourself, college/workplace, and preferred locality..."
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConnectModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  Utensils,
  Cigarette,
  Wine,
  Moon,
  Sparkles,
  Bookmark,
  UserPlus,
  MessageSquare,
  Flag,
  Ban,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { userApi, connectionApi, messageApi, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CompatibilityRing } from '../components/common/CompatibilityRing';
import { VerificationBadge } from '../components/common/Badge';
import { PropertyCard } from '../components/flats/PropertyCard';
import { ReportModal } from '../components/common/ReportModal';
import { Modal } from '../components/common/Modal';
import { formatINR } from '../data/indianCities';

export function FlatmateProfilePage() {
  const { id } = useParams();
  const { user, setUser, refreshMe } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [introMessage, setIntroMessage] = useState('');

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await userApi.getProfile(id);
      setData(res.data);
      setIntroMessage(
        `Hi ${res.data.profile.fullName.split(' ')[0]}, I'd love to connect about sharing a flat in ${res.data.profile.city}!`
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Profile unavailable.');
      navigate('/flatmates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [id]);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const { profile, compatibility, connectionStatus, isSaved, listings } = data;
  const isSelf = user?._id === profile._id;

  const handleSave = async () => {
    if (!user) return navigate('/login');
    const res = await userApi.toggleSave(profile._id);
    setData((d) => ({ ...d, isSaved: res.data.isSaved }));
    toast.success(res.data.isSaved ? 'Saved profile' : 'Removed from saved');
  };

  const handleConnect = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      const res = await connectionApi.send(profile._id, introMessage);
      setData((d) => ({ ...d, connectionStatus: res.data.connectionStatus || 'pending_sent' }));
      toast.success(res.data.message);
      setConnectOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send connection request.');
    }
  };

  const handleStartChat = async () => {
    if (!user) return navigate('/login');
    try {
      const res = await messageApi.startConversation(profile._id);
      navigate(`/messages?c=${res.data.conversation._id}&share=1`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to start chat.');
    }
  };

  const handleBlock = async () => {
    if (!window.confirm(`Block ${profile.fullName}? You will no longer see each other.`)) return;
    try {
      await userApi.blockUser(profile._id);
      toast.success('User blocked.');
      navigate('/flatmates');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not block user.');
    }
  };

  const weights = compatibility?.weights || {
    budget: 25,
    location: 25,
    lifestyle: 20,
    professionSchedule: 15,
    roomPreferences: 15,
  };

  const breakdownRows = compatibility?.hasSufficientData
    ? [
        { label: `Budget Overlap (${weights.budget}%)`, val: compatibility.breakdown.budget, max: weights.budget },
        { label: `Location & Society (${weights.location}%)`, val: compatibility.breakdown.location, max: weights.location },
        { label: `Lifestyle & Habits (${weights.lifestyle}%)`, val: compatibility.breakdown.lifestyle, max: weights.lifestyle },
        { label: `Profession & Schedule (${weights.professionSchedule}%)`, val: compatibility.breakdown.professionSchedule, max: weights.professionSchedule },
        { label: `Room Preferences (${weights.roomPreferences}%)`, val: compatibility.breakdown.roomPreferences, max: weights.roomPreferences },
      ]
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Top Profile Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <img
              src={
                resolveMediaUrl(profile.avatar) ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.fullName)}&background=f43f5e&color=fff&size=200`
              }
              alt={profile.fullName}
              className="h-24 w-24 rounded-3xl object-cover ring-4 ring-slate-100 dark:ring-slate-800"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  {profile.fullName}
                  {profile.age ? `, ${profile.age}` : ''}
                </h1>
                <VerificationBadge status={profile.verificationStatus} />
                {profile.isEmailVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Email Verified
                  </span>
                )}
              </div>

              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-4 w-4 text-slate-400" />
                  {profile.professionStatus}
                  {profile.organization ? ` at ${profile.organization}` : ''}
                  {profile.course ? ` (${profile.course}${profile.yearOfStudy ? `, ${profile.yearOfStudy}` : ''})` : ''}
                  {profile.jobDesignation ? ` (${profile.jobDesignation})` : ''}
                </span>
                {(profile.collegeLocation || profile.workLocation) && (
                  <>
                    <span>•</span>
                    <span>Campus/Work: {profile.collegeLocation || profile.workLocation}</span>
                  </>
                )}
                <span>•</span>
                <span>{profile.gender}</span>
              </p>

              <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-400">
                <MapPin className="h-4 w-4" />
                {[
                  profile.societyName,
                  profile.block,
                  profile.floor,
                  profile.sector || profile.locality,
                  profile.city,
                  profile.state,
                ]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
              {!isSelf && data.distanceInfo?.label && (
                <p className="mt-0.5 text-xs font-semibold text-slate-500">
                  {data.distanceInfo.label}
                </p>
              )}
            </div>
          </div>

          {/* Compatibility Ring + Actions */}
          <div className="flex flex-col items-start gap-3 md:items-end">
            {compatibility && !isSelf && (
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-2.5 dark:bg-slate-800">
                {compatibility.hasSufficientData ? (
                  <>
                    <CompatibilityRing score={compatibility.score} size={52} />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Compatibility
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {compatibility.score >= 80
                          ? 'Great Match!'
                          : compatibility.score >= 60
                          ? 'Good Match'
                          : 'Moderate Match'}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="max-w-[200px]">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Compatibility
                    </p>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {compatibility.reasons?.[0] || 'Complete profile details to unlock score.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {!isSelf ? (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleStartChat}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageSquare className="h-4 w-4" /> Chat &amp; Share Details
                </button>
                {connectionStatus === 'accepted' ? (
                  <span className="inline-flex items-center rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Connected
                  </span>
                ) : connectionStatus === 'pending_sent' ? (
                  <button
                    disabled
                    className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-500 dark:bg-slate-800"
                  >
                    Request Pending
                  </button>
                ) : connectionStatus === 'pending_received' ? (
                  <Link
                    to="/connections"
                    className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Respond to Request
                  </Link>
                ) : (
                  <button
                    onClick={() => (user ? setConnectOpen(true) : navigate('/login'))}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    <UserPlus className="h-4 w-4" /> Connect
                  </button>
                )}

                <button
                  onClick={handleSave}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
                    isSaved
                      ? 'border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-800 dark:bg-brand-950/60'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>

                {user && (
                  <>
                    <button
                      onClick={() => setReportOpen(true)}
                      className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-slate-800"
                      title="Report profile"
                    >
                      <Flag className="h-4 w-4" />
                    </button>
                    <button
                      onClick={handleBlock}
                      className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-slate-800"
                      title="Block user"
                    >
                      <Ban className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {user?.onboardingCompleted && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete your public roommate need post?')) return;
                      try {
                        const res = await userApi.deleteRoommatePost();
                        setUser(res.data.user);
                        await refreshMe();
                        toast.success('Your roommate need post has been deleted.');
                        navigate('/roommates');
                      } catch (err) {
                        toast.error(err.response?.data?.message || 'Could not delete post.');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" /> Delete Post
                  </button>
                )}
                <Link
                  to="/settings"
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
                >
                  Edit My Profile
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Budget & Looking For Bar */}
        <div className="mt-6 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-3 dark:bg-slate-800/60">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Monthly Budget</p>
            <p className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
              {formatINR(profile.budgetMin)} – {formatINR(profile.budgetMax)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Looking For</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
              {profile.lookingFor}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Move-in Timeline</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
              {profile.moveInTimeline}
            </p>
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <div className="mt-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">About</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {profile.bio}
            </p>
          </div>
        )}
      </div>

      {/* Details + Compatibility Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Lifestyle */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold">Lifestyle & Daily Habits</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { icon: Utensils, label: 'Food Preference', val: profile.foodPreference },
                { icon: Moon, label: 'Sleep Schedule', val: profile.sleepSchedule },
                { icon: Sparkles, label: 'Cleanliness', val: profile.cleanliness },
                { icon: Cigarette, label: 'Smoking', val: profile.smoking },
                { icon: Wine, label: 'Drinking', val: profile.drinking },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.label}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                  >
                    <div className="rounded-lg bg-brand-50 p-2 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">{row.label}</p>
                      <p className="text-sm font-bold">{row.val}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {profile.hobbies?.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Hobbies & Interests
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.hobbies.map((h) => (
                    <span
                      key={h}
                      className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Roommate Preferences */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold">Preferred Roommate</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Gender Preference</p>
                <p className="font-bold">{profile.preferredGender}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Profession</p>
                <p className="font-bold">{profile.preferredProfession}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Kitchen / Food Rule</p>
                <p className="font-bold">{profile.preferredFood}</p>
              </div>
            </div>
            {profile.preferredTraits?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.preferredTraits.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Compatibility Breakdown */}
        {compatibility && !isSelf && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold">Compatibility Breakdown</h2>
            <p className="mt-1 text-xs text-slate-500">
              How well your preferences align with {profile.fullName.split(' ')[0]}
            </p>
            <div className="mt-5 space-y-3.5">
              {breakdownRows.map((row) => (
                <div key={row.label}>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span>{row.label}</span>
                    <span>
                      {row.val}/{row.max}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500"
                      style={{ width: `${Math.round((row.val / row.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            {compatibility.reasons?.length > 0 && (
              <ul className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                {compatibility.reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Listings by this user */}
      {listings?.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">Flats Posted by {profile.fullName}</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {listings.map((p) => (
              <PropertyCard key={p._id} property={{ ...p, owner: profile }} />
            ))}
          </div>
        </section>
      )}

      <Modal
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
        title={`Connect with ${profile.fullName}`}
        subtitle="Personal contact details stay private until you both connect."
      >
        <form onSubmit={handleConnect} className="space-y-4">
          <textarea
            rows={3}
            value={introMessage}
            onChange={(e) => setIntroMessage(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConnectOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Send Request
            </button>
          </div>
        </form>
      </Modal>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="user"
        targetId={profile._id}
        targetLabel={profile.fullName}
      />
    </div>
  );
}

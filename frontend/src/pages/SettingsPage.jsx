import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Ban,
  Sun,
  Moon,
  CheckCircle2,
  Loader2,
  UserCheck,
  Trash2,
  Camera,
  ChevronRight,
  Bell,
  Globe,
  Info,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { authApi, resolveMediaUrl, uploadApi, userApi } from '../services/api';
import { useAppMode } from '../utils/appMode';
import {
  INDIAN_CITIES,
  HOBBIES_LIST,
  getLocalitiesForCity,
  formatINR,
} from '../data/indianCities';
import { ImageUploader } from '../components/common/ImageUploader';
import { VerificationBadge } from '../components/common/Badge';
import { LocationSelector } from '../components/common/LocationSelector';

export function SettingsPage({ defaultTab = 'profile' }) {
  const { user, setUser, refreshMe, logout } = useAuth();
  const { theme, themeMode, setTheme, toggleTheme, language, setLanguage } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const isApp = useAppMode();

  const [tab, setTab] = useState(defaultTab);
  const [appSubView, setAppSubView] = useState(defaultTab); // 'menu' | 'profile' | 'verification' | 'notifications' | 'security'
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    setTab(defaultTab === 'menu' ? 'safety' : defaultTab);
    setAppSubView(defaultTab);
  }, [defaultTab]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    avatar: user?.avatar || '',
    age: user?.age || 24,
    gender: user?.gender || 'Male',
    professionStatus: user?.professionStatus || 'Working Professional',
    college: user?.college || (user?.professionStatus === 'Student' ? user?.organization || '' : ''),
    course: user?.course || '',
    yearOfStudy: user?.yearOfStudy || '',
    collegeLocation: user?.collegeLocation || '',
    company:
      user?.company ||
      (user?.professionStatus === 'Working Professional' ? user?.organization || '' : ''),
    jobDesignation: user?.jobDesignation || '',
    freelanceField: user?.freelanceField || '',
    workLocation: user?.workLocation || '',
    organization: user?.organization || '',
    bio: user?.bio || '',
    country: user?.country || 'India',
    state: user?.state || '',
    city: user?.city || 'Bengaluru',
    sector: user?.sector || '',
    locality: user?.locality || '',
    societyName: user?.societyName || '',
    block: user?.block || '',
    floor: user?.floor || '',
    latitude: user?.latitude ?? null,
    longitude: user?.longitude ?? null,
    locationAccuracy: user?.locationAccuracy ?? null,
    coordinates: user?.coordinates || null,
    preferredLocalities: user?.preferredLocalities || [],
    budgetMin: user?.budgetMin || 10000,
    budgetMax: user?.budgetMax || 18000,
    moveInTimeline: user?.moveInTimeline || 'Flexible',
    moveInDate: user?.moveInDate ? new Date(user.moveInDate).toISOString().slice(0, 10) : '',
    moveOutDate: user?.moveOutDate ? new Date(user.moveOutDate).toISOString().slice(0, 10) : '',
    userIntent: user?.userIntent || 'need_roommate',
    lookingFor: user?.lookingFor || 'Looking for a Roommate',
    notificationPreferences: user?.notificationPreferences || {
      savedSearchAlerts: true,
      listingExpiryAlerts: true,
      connectionAlerts: true,
      chatAlerts: true,
    },
    roomSharingPreference: user?.roomSharingPreference || 'Any',
    foodPreference: user?.foodPreference || 'Vegetarian',
    smoking: user?.smoking || 'Never',
    drinking: user?.drinking || 'Never',
    sleepSchedule: user?.sleepSchedule || 'Flexible',
    cleanliness: user?.cleanliness || 'Moderately Tidy',
    hobbies: user?.hobbies || [],
    preferredGender: user?.preferredGender || 'Any',
    preferredProfession: user?.preferredProfession || 'Any',
    preferredFood: user?.preferredFood || 'Any',
  });

  const [verifyNote, setVerifyNote] = useState(user?.verificationNote || '');
  const [studentIdNumber, setStudentIdNumber] = useState(user?.studentIdNumber || '');
  const [verifyPhone, setVerifyPhone] = useState(user?.phone?.replace('+91', '') || '');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (tab === 'safety') {
      userApi
        .getBlocked()
        .then((res) => setBlockedUsers(res.data.users || []))
        .catch(() => {});
    }
  }, [tab]);

  const toggleArr = (key, val) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val],
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (form.professionStatus === 'Student' && !form.college?.trim()) {
      toast.error('College / University name is required for Students.');
      return;
    }
    if (form.professionStatus === 'Working Professional' && !form.company?.trim()) {
      toast.error('Company name is required for Working Professionals.');
      return;
    }
    setSaving(true);
    try {
      const derivedOrg =
        form.professionStatus === 'Student'
          ? form.college.trim()
          : form.professionStatus === 'Working Professional'
          ? form.company.trim()
          : form.freelanceField.trim() || form.organization.trim();
      const { data } = await userApi.updateProfile({
        ...form,
        organization: derivedOrg,
        age: Number(form.age),
        budgetMin: Number(form.budgetMin),
        budgetMax: Number(form.budgetMax),
        onboardingCompleted: true,
      });
      setUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleRequestVerification = async (e) => {
    e.preventDefault();
    try {
      const { data } = await userApi.requestVerification({
        verificationNote: verifyNote,
        studentIdNumber,
        phone: verifyPhone,
      });
      setUser(data.user);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit verification request.');
    }
  };

  const handleVerifyEmailNow = async () => {
    try {
      const { data } = await authApi.resendVerification();
      if (data.devVerificationToken) {
        await authApi.verifyEmail(data.devVerificationToken);
        await refreshMe();
        toast.success('Email verified!');
      } else {
        toast.success(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email verification failed.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authApi.changePassword(passwords);
      toast.success(data.message);
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed.');
    }
  };

  const handleUnblock = async (id) => {
    try {
      await userApi.unblockUser(id);
      setBlockedUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success('User unblocked.');
    } catch {
      toast.error('Failed to unblock.');
    }
  };

  const localities = getLocalitiesForCity(form.city);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const { data } = await uploadApi.images([file]);
      const url = data.images?.[0]?.url;
      if (url) {
        setForm((p) => ({ ...p, avatar: url }));
        await userApi.updateProfile({ avatar: url });
        await refreshMe();
        toast.success('Photo updated!');
      }
    } catch {
      toast.error('Could not upload photo.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (isApp) {
    /* Blueprint: Edit Profile */
    if (appSubView === 'profile') {
      const initials = String(form.fullName || 'U')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join('');

      return (
        <div className="mx-auto max-w-2xl px-4 pb-8 pt-3">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#137AE5] text-xl font-extrabold text-white ring-4 ring-[#EBF4FE]">
                  {form.avatar ? (
                    <img
                      src={resolveMediaUrl(form.avatar)}
                      alt={form.fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{initials || 'RM'}</span>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#13A161] text-white shadow-md ring-2 ring-white">
                  {uploadingAvatar ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              <div className="px-4 py-3">
                <label className="block text-[11px] font-bold text-slate-400">Name</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="mt-0.5 w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none dark:text-white"
                />
              </div>

              <div className="px-4 py-3">
                <label className="block text-[11px] font-bold text-slate-400">
                  Course / Profession
                </label>
                <input
                  value={form.professionStatus === 'Student' ? form.course : form.jobDesignation}
                  onChange={(e) =>
                    setForm((p) =>
                      p.professionStatus === 'Student'
                        ? { ...p, course: e.target.value }
                        : { ...p, jobDesignation: e.target.value }
                    )
                  }
                  placeholder={form.professionStatus || 'e.g. B.Tech CSE'}
                  className="mt-0.5 w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none dark:text-white"
                />
              </div>

              <div className="px-4 py-3">
                <label className="block text-[11px] font-bold text-slate-400">
                  College / Company
                </label>
                <input
                  value={form.professionStatus === 'Student' ? form.college : form.company}
                  onChange={(e) =>
                    setForm((p) =>
                      p.professionStatus === 'Student'
                        ? { ...p, college: e.target.value, organization: e.target.value }
                        : { ...p, company: e.target.value, organization: e.target.value }
                    )
                  }
                  placeholder="Enter college or company"
                  className="mt-0.5 w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none dark:text-white"
                />
              </div>

              <div className="px-4 py-3">
                <label className="block text-[11px] font-bold text-slate-400">
                  City &amp; Preferences
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <select
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    className="rounded-xl bg-slate-50 px-2.5 py-2 text-xs font-bold dark:bg-slate-800"
                  >
                    {INDIAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={form.roomSharingPreference}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, roomSharingPreference: e.target.value }))
                    }
                    className="rounded-xl bg-slate-50 px-2.5 py-2 text-xs font-bold dark:bg-slate-800"
                  >
                    <option value="Any">Roommate / Room</option>
                    <option value="Single Room">Single Room</option>
                    <option value="Double Sharing">Double Sharing</option>
                    <option value="Triple Sharing">Triple Sharing</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#137AE5] py-3.5 text-sm font-bold text-white shadow-sm disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </button>
          </form>
        </div>
      );
    }

    /* Blueprint: Safety & Verification */
    if (appSubView === 'verification') {
      const isVerified = user?.verificationStatus === 'verified';
      return (
        <div className="mx-auto max-w-2xl space-y-4 px-4 pb-8 pt-4">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EBF4FE] text-[#137AE5]">
              <ShieldCheck className="h-10 w-10 fill-[#137AE5] text-white" strokeWidth={2} />
            </div>
            <h1 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
              {isVerified
                ? 'Verified Account'
                : user?.verificationStatus === 'pending'
                ? 'Verification Pending'
                : 'Verify Your Account'}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              {isVerified
                ? 'You are verified!'
                : 'Verify your identity for higher trust & replies'}
            </p>

            <div className="mt-5 space-y-2.5 text-left">
              {[
                { label: 'Email Verified', ok: Boolean(user?.isEmailVerified) },
                { label: 'Phone Verified', ok: Boolean(user?.isPhoneVerified) },
                {
                  label: 'Student / College Verified',
                  ok: Boolean(user?.isStudentVerified || isVerified),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-bold dark:bg-slate-800"
                >
                  <CheckCircle2
                    className={`h-4 w-4 ${row.ok ? 'text-[#13A161]' : 'text-slate-300'}`}
                  />
                  <span className="text-slate-800 dark:text-slate-100">{row.label}</span>
                </div>
              ))}
            </div>
            {isVerified && (
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="mt-5 w-full rounded-2xl bg-[#137AE5] py-3 text-sm font-bold text-white"
              >
                View Details
              </button>
            )}
          </div>

          {!isVerified && (
            <form
              onSubmit={handleRequestVerification}
              className="space-y-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <input
                value={studentIdNumber}
                onChange={(e) => setStudentIdNumber(e.target.value)}
                placeholder="College ID / Work ID (optional)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <textarea
                rows={2}
                required
                value={verifyNote}
                onChange={(e) => setVerifyNote(e.target.value)}
                placeholder="College / Company details for verification..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="w-full rounded-2xl bg-[#137AE5] py-3 text-sm font-bold text-white"
              >
                Submit Verification
              </button>
            </form>
          )}
        </div>
      );
    }

    /* App Subviews from Settings Menu: Notifications | Security */
    if (appSubView === 'notifications') {
      return (
        <div className="mx-auto max-w-2xl px-4 pb-8 pt-3">
          <button
            type="button"
            onClick={() => setAppSubView('menu')}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#137AE5]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Settings
          </button>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {[
              { key: 'savedSearchAlerts', label: 'New Room Matches' },
              { key: 'connectionAlerts', label: 'Connection Requests' },
              { key: 'chatAlerts', label: 'Chat Messages' },
              { key: 'listingExpiryAlerts', label: 'Listing Updates' },
            ].map((pref) => (
              <label
                key={pref.key}
                className="flex cursor-pointer items-center justify-between px-4 py-4"
              >
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {pref.label}
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(form.notificationPreferences?.[pref.key])}
                  onChange={(e) => {
                    const nextPrefs = {
                      ...form.notificationPreferences,
                      [pref.key]: e.target.checked,
                    };
                    setForm((p) => ({ ...p, notificationPreferences: nextPrefs }));
                    userApi
                      .updateProfile({ notificationPreferences: nextPrefs })
                      .then((res) => {
                        setUser(res.data.user);
                        toast.success('Updated');
                      })
                      .catch(() => {});
                  }}
                  className="h-4.5 w-4.5 accent-[#137AE5]"
                />
              </label>
            ))}
          </div>
        </div>
      );
    }

    if (appSubView === 'security') {
      return (
        <div className="mx-auto max-w-2xl space-y-4 px-4 pb-8 pt-3">
          <button
            type="button"
            onClick={() => setAppSubView('menu')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#137AE5]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Settings
          </button>

          <form
            onSubmit={handleChangePassword}
            className="space-y-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Change Password
            </h2>
            <input
              type="password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
              }
              placeholder="Current password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
              placeholder="New password (min 6 chars)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#137AE5] py-2.5 text-xs font-bold text-white"
            >
              Update Password
            </button>
          </form>

          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Blocked Users
            </h2>
            {blockedUsers.length === 0 ? (
              <p className="mt-1 text-xs text-slate-500">No blocked users.</p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {blockedUsers.map((u) => (
                  <div
                    key={u._id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800"
                  >
                    <span className="font-bold">{u.fullName}</span>
                    <button
                      type="button"
                      onClick={() => handleUnblock(u._id)}
                      className="font-bold text-[#137AE5]"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
            <p className="text-xs font-extrabold text-rose-700 dark:text-rose-300">
              Delete Account Permanently
            </p>
            <div className="mt-2.5 flex gap-2">
              <input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder='Type "DELETE"'
                className="flex-1 rounded-xl border border-rose-300 bg-white px-3 py-2 text-xs dark:border-rose-800 dark:bg-slate-900"
              />
              <button
                type="button"
                disabled={deleteConfirmText !== 'DELETE' || deletingAccount}
                onClick={async () => {
                  setDeletingAccount(true);
                  try {
                    const res = await userApi.deleteAccount('DELETE');
                    toast.success(res.data.message);
                    logout();
                    navigate('/');
                  } catch (err) {
                    toast.error(err.response?.data?.message || 'Failed.');
                  } finally {
                    setDeletingAccount(false);
                  }
                }}
                className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      );
    }

    /* Blueprint: Main Settings Menu Screen */
    const nextThemeMode =
      themeMode === 'system' ? 'light' : themeMode === 'light' ? 'dark' : 'system';

    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-8 pt-3">
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setAppSubView('notifications')}
            className="flex w-full items-center justify-between px-4 py-4 text-left"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <Bell className="h-4.5 w-4.5 text-[#137AE5]" /> Notifications
            </span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => {
              userApi
                .getBlocked()
                .then((res) => setBlockedUsers(res.data.users || []))
                .catch(() => {});
              setAppSubView('security');
            }}
            className="flex w-full items-center justify-between px-4 py-4 text-left"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <Lock className="h-4.5 w-4.5 text-[#137AE5]" /> Privacy &amp; Security
            </span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => setLanguage(language === 'English' ? 'Hindi' : 'English')}
            className="flex w-full items-center justify-between px-4 py-4 text-left"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <Globe className="h-4.5 w-4.5 text-[#137AE5]" /> Language
            </span>
            <span className="flex items-center gap-1 text-xs font-bold text-slate-500">
              {language} <ChevronRight className="h-4 w-4 text-slate-400" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTheme(nextThemeMode)}
            className="flex w-full items-center justify-between px-4 py-4 text-left"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {theme === 'dark' ? (
                <Moon className="h-4.5 w-4.5 text-[#137AE5]" />
              ) : (
                <Sun className="h-4.5 w-4.5 text-[#137AE5]" />
              )}{' '}
              App Theme
            </span>
            <span className="flex items-center gap-1 text-xs font-bold capitalize text-slate-500">
              {themeMode} <ChevronRight className="h-4 w-4 text-slate-400" />
            </span>
          </button>

          <Link
            to="/support?section=about"
            className="flex w-full items-center justify-between px-4 py-4 text-left"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <Info className="h-4.5 w-4.5 text-[#137AE5]" /> About ROOMIXA
            </span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-100 bg-white py-3.5 text-sm font-bold text-rose-600 shadow-sm dark:border-rose-900/40 dark:bg-slate-900"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Settings & Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your flatmate preferences, verification badges, and privacy controls.
          </p>
        </div>

        <button
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { key: 'profile', label: 'Edit Profile & Lifestyle' },
          { key: 'verification', label: 'Trust & Verification' },
          { key: 'safety', label: 'Password & Blocked Users' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === t.key
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <ImageUploader
            label="Change Profile Photo"
            images={form.avatar}
            onChange={(url) => setForm((p) => ({ ...p, avatar: url }))}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Full Name
              </label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Age
              </label>
              <input
                type="number"
                min={18}
                max={75}
                value={form.age}
                onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Non-Binary</option>
                <option>Prefer not to say</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Profession *
              </label>
              <select
                value={form.professionStatus}
                onChange={(e) => setForm((p) => ({ ...p, professionStatus: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Student">Student</option>
                <option value="Working Professional">Working Professional</option>
                <option value="Freelancer">Freelancer</option>
                <option value="Other">Other</option>
              </select>
            </div>
            {form.professionStatus === 'Student' && (
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  College / University *
                </label>
                <input
                  required
                  value={form.college}
                  onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))}
                  placeholder="e.g. IIT Delhi"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            )}
            {form.professionStatus === 'Working Professional' && (
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Company *
                </label>
                <input
                  required
                  value={form.company}
                  onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                  placeholder="e.g. Razorpay"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            )}
            {(form.professionStatus === 'Freelancer' || form.professionStatus === 'Other') && (
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Field / Work Type
                </label>
                <input
                  value={form.freelanceField}
                  onChange={(e) => setForm((p) => ({ ...p, freelanceField: e.target.value }))}
                  placeholder="e.g. UI/UX Designer"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Your Primary Goal
              </label>
              <select
                value={form.userIntent}
                onChange={(e) => setForm((p) => ({ ...p, userIntent: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="need_roommate">I need a Roommate</option>
                <option value="need_room">I need a Room</option>
                <option value="leaving_room">I am Leaving My Room</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Room Sharing Preference
              </label>
              <select
                value={form.roomSharingPreference}
                onChange={(e) => setForm((p) => ({ ...p, roomSharingPreference: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Any">Any</option>
                <option value="Single Room">Single Room</option>
                <option value="Double Sharing">Double Sharing</option>
                <option value="Triple Sharing">Triple Sharing</option>
              </select>
            </div>
          </div>

          {form.professionStatus === 'Student' ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Course / Degree
                </label>
                <input
                  value={form.course}
                  onChange={(e) => setForm((p) => ({ ...p, course: e.target.value }))}
                  placeholder="e.g. B.Tech CSE"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Year of Study
                </label>
                <input
                  value={form.yearOfStudy}
                  onChange={(e) => setForm((p) => ({ ...p, yearOfStudy: e.target.value }))}
                  placeholder="e.g. 3rd Year"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  College Location
                </label>
                <input
                  value={form.collegeLocation}
                  onChange={(e) => setForm((p) => ({ ...p, collegeLocation: e.target.value }))}
                  placeholder="e.g. Hauz Khas, New Delhi"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>
          ) : form.professionStatus === 'Working Professional' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Job Role / Designation
                </label>
                <input
                  value={form.jobDesignation}
                  onChange={(e) => setForm((p) => ({ ...p, jobDesignation: e.target.value }))}
                  placeholder="e.g. Software Engineer"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Work Location
                </label>
                <input
                  value={form.workLocation}
                  onChange={(e) => setForm((p) => ({ ...p, workLocation: e.target.value }))}
                  placeholder="e.g. Bellandur"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Work / Study Location
              </label>
              <input
                value={form.workLocation}
                onChange={(e) => setForm((p) => ({ ...p, workLocation: e.target.value }))}
                placeholder="e.g. Remote / Koramangala"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}

          <LocationSelector
            value={{
              country: form.country,
              state: form.state,
              city: form.city,
              sector: form.sector,
              locality: form.locality,
              societyName: form.societyName,
              block: form.block,
              floor: form.floor,
              coordinates: form.coordinates,
            }}
            onChange={(loc) => setForm((p) => ({ ...p, ...loc }))}
            showFloor
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
              Preferred Localities in {form.city}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {localities.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => toggleArr('preferredLocalities', loc)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    form.preferredLocalities.includes(loc)
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Budget Min ({formatINR(form.budgetMin)})
              </label>
              <input
                type="number"
                value={form.budgetMin}
                onChange={(e) => setForm((p) => ({ ...p, budgetMin: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Budget Max ({formatINR(form.budgetMax)})
              </label>
              <input
                type="number"
                value={form.budgetMax}
                onChange={(e) => setForm((p) => ({ ...p, budgetMax: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Food</label>
              <select
                value={form.foodPreference}
                onChange={(e) => setForm((p) => ({ ...p, foodPreference: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option>Vegetarian</option>
                <option>Non-Vegetarian</option>
                <option>Eggetarian</option>
                <option>Vegan</option>
                <option>Jain</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Smoking</label>
              <select
                value={form.smoking}
                onChange={(e) => setForm((p) => ({ ...p, smoking: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option>Never</option>
                <option>Occasionally</option>
                <option>Regularly</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Drinking</label>
              <select
                value={form.drinking}
                onChange={(e) => setForm((p) => ({ ...p, drinking: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option>Never</option>
                <option>Socially</option>
                <option>Regularly</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Sleep</label>
              <select
                value={form.sleepSchedule}
                onChange={(e) => setForm((p) => ({ ...p, sleepSchedule: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option>Early Bird</option>
                <option>Night Owl</option>
                <option>Flexible</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Cleanliness</label>
              <select
                value={form.cleanliness}
                onChange={(e) => setForm((p) => ({ ...p, cleanliness: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option>Neat Freak</option>
                <option>Moderately Tidy</option>
                <option>Relaxed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
              Hobbies & Interests
            </label>
            <div className="flex flex-wrap gap-1.5">
              {HOBBIES_LIST.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => toggleArr('hobbies', h)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    form.hobbies.includes(h)
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Profile Changes
          </button>
        </form>
      )}

      {tab === 'verification' && (
        <div className="mt-6 space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Email Verification</h2>
                <p className="text-sm text-slate-500">
                  Your email ({user?.email}) is kept private and never shown publicly.
                </p>
              </div>
              {user?.isEmailVerified ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Verified
                </span>
              ) : (
                <button
                  onClick={handleVerifyEmailNow}
                  className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Verify Email
                </button>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <UserCheck className="h-5 w-5 text-brand-500" /> Profile Verification Badge
                </h2>
                <p className="text-sm text-slate-500">
                  Get a Verified badge by sharing your college/company domain or LinkedIn profile for
                  admin moderation review.
                </p>
              </div>
              <VerificationBadge status={user?.verificationStatus} />
            </div>

            {user?.verificationStatus !== 'verified' && (
              <form onSubmit={handleRequestVerification} className="mt-4 space-y-3">
                <input
                  value={verifyNote}
                  onChange={(e) => setVerifyNote(e.target.value)}
                  required
                  placeholder="e.g. College/Work email: name@company.com or LinkedIn URL"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={studentIdNumber}
                    onChange={(e) => setStudentIdNumber(e.target.value)}
                    placeholder="Optional Student / Employee ID (kept private)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  <input
                    type="tel"
                    maxLength={10}
                    value={verifyPhone}
                    onChange={(e) => setVerifyPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit Phone (for verification)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Phone status:{' '}
                    <strong className={user?.isPhoneVerified ? 'text-emerald-600' : 'text-amber-600'}>
                      {user?.isPhoneVerified ? 'Verified' : 'Pending / Unverified'}
                    </strong>
                  </span>
                  <span>Student ID verification: {user?.isStudentVerified ? 'Verified' : 'Optional'}</span>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
                >
                  <ShieldCheck className="h-4 w-4" /> Submit Verification Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {tab === 'safety' && (
        <div className="mt-6 space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold">Alert &amp; Notification Preferences</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Control which alerts ROOMIXA sends you (applied automatically to Saved Search &amp; Expiry reminders).
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { key: 'savedSearchAlerts', label: 'Saved Search Match Alerts' },
                { key: 'listingExpiryAlerts', label: 'Room Transfer Expiry Reminders' },
                { key: 'connectionAlerts', label: 'Incoming Connection Alerts' },
                { key: 'chatAlerts', label: 'Real-Time Chat Alerts' },
              ].map((pref) => (
                <label
                  key={pref.key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-3 text-sm font-medium dark:border-slate-800"
                >
                  <span>{pref.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(form.notificationPreferences?.[pref.key])}
                    onChange={(e) => {
                      const nextPrefs = {
                        ...form.notificationPreferences,
                        [pref.key]: e.target.checked,
                      };
                      setForm((p) => ({ ...p, notificationPreferences: nextPrefs }));
                      userApi
                        .updateProfile({ notificationPreferences: nextPrefs })
                        .then((res) => {
                          setUser(res.data.user);
                          toast.success('Notification preferences updated.');
                        })
                        .catch(() => {});
                    }}
                    className="h-4 w-4 rounded text-brand-600"
                  />
                </label>
              ))}
            </div>
          </div>
          <form
            onSubmit={handleChangePassword}
            className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Lock className="h-5 w-5 text-brand-500" /> Change Password
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
                }
                placeholder="Current password"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                placeholder="New password (min 6 chars)"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button
              type="submit"
              className="mt-4 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white"
            >
              Update Password
            </button>
          </form>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Ban className="h-5 w-5 text-rose-500" /> Blocked Users
            </h2>
            {blockedUsers.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">You have not blocked anyone.</p>
            ) : (
              <div className="mt-4 space-y-2">
                {blockedUsers.map((u) => (
                  <div
                    key={u._id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <span className="text-sm font-semibold">
                      {u.fullName} ({u.city})
                    </span>
                    <button
                      onClick={() => handleUnblock(u._id)}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-rose-200 bg-rose-50/60 p-6 dark:border-rose-900/50 dark:bg-rose-950/20">
            <h2 className="flex items-center gap-2 text-lg font-bold text-rose-700 dark:text-rose-400">
              <Trash2 className="h-5 w-5" /> Delete Account &amp; Personal Data
            </h2>
            <p className="mt-1 text-xs text-rose-800/80 dark:text-rose-300">
              Permanently deletes your ROOMIXA profile, connections, chats, saved searches,
              notifications, and active room transfer listings. Type <strong>DELETE</strong> to confirm.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder='Type "DELETE" to confirm'
                className="rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-sm focus:border-rose-500 focus:outline-none dark:border-rose-800 dark:bg-slate-900"
              />
              <button
                type="button"
                disabled={deleteConfirmText !== 'DELETE' || deletingAccount}
                onClick={async () => {
                  setDeletingAccount(true);
                  try {
                    const res = await userApi.deleteAccount('DELETE');
                    toast.success(res.data.message);
                    logout();
                    navigate('/');
                  } catch (err) {
                    toast.error(err.response?.data?.message || 'Failed to delete account.');
                  } finally {
                    setDeletingAccount(false);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingAccount && <Loader2 className="h-4 w-4 animate-spin" />}
                Permanently Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

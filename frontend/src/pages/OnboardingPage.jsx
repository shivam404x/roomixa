import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight, ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userApi } from '../services/api';
import {
  INDIAN_CITIES,
  HOBBIES_LIST,
  getLocalitiesForCity,
  formatINR,
} from '../data/indianCities';
import { ImageUploader } from '../components/common/ImageUploader';
import { LocationSelector } from '../components/common/LocationSelector';

const STEPS = ['Basic Info', 'Location & Budget', 'Lifestyle Habits', 'Roommate Fit'];

export function OnboardingPage() {
  const { user, setUser, refreshMe } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    avatar: user?.avatar || '',
    age: user?.age || 21,
    gender: user?.gender || 'Male',
    professionStatus: user?.professionStatus || 'Student',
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
    state: user?.state || 'Delhi',
    city: user?.city || 'Delhi NCR',
    sector: user?.sector || 'Hauz Khas',
    locality: user?.locality || 'Hauz Khas',
    societyName: user?.societyName || '',
    block: user?.block || '',
    floor: user?.floor || '',
    latitude: user?.latitude ?? null,
    longitude: user?.longitude ?? null,
    locationAccuracy: user?.locationAccuracy ?? null,
    coordinates: user?.coordinates || null,
    preferredLocalities: user?.preferredLocalities?.length ? user.preferredLocalities : ['Hauz Khas'],
    budgetMin: user?.budgetMin || 8000,
    budgetMax: user?.budgetMax || 16000,
    moveInTimeline: user?.moveInTimeline || 'Within 2 weeks',
    moveInDate: user?.moveInDate ? new Date(user.moveInDate).toISOString().slice(0, 10) : '',
    moveOutDate: user?.moveOutDate ? new Date(user.moveOutDate).toISOString().slice(0, 10) : '',
    userIntent: user?.userIntent || 'need_roommate',
    lookingFor: user?.lookingFor || 'Looking for a Roommate',
    roomSharingPreference: user?.roomSharingPreference || 'Double Sharing',
    foodPreference: user?.foodPreference || 'Vegetarian',
    smoking: user?.smoking || 'Never',
    drinking: user?.drinking || 'Socially',
    sleepSchedule: user?.sleepSchedule || 'Flexible',
    cleanliness: user?.cleanliness || 'Moderately Tidy',
    hobbies: user?.hobbies?.length ? user.hobbies : ['Coffee', 'Music'],
    preferredGender: user?.preferredGender || 'Any',
    preferredProfession: user?.preferredProfession || 'Any',
    preferredFood: user?.preferredFood || 'Any',
    preferredTraits: user?.preferredTraits?.length
      ? user.preferredTraits
      : ['Tidy common areas', 'Respects privacy'],
  });

  const localities = getLocalitiesForCity(form.city);

  const toggleArrayItem = (key, value) => {
    setForm((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((v) => v !== value) : [...prev[key], value],
      };
    });
  };

  const validateProfessionStep = () => {
    if (!form.fullName?.trim()) {
      toast.error('Please enter your full name.');
      return false;
    }
    if (form.professionStatus === 'Student' && !form.college?.trim()) {
      toast.error('Please enter your College / University name.');
      return false;
    }
    if (form.professionStatus === 'Working Professional' && !form.company?.trim()) {
      toast.error('Please enter your Company name.');
      return false;
    }
    return true;
  };

  const handleFinish = async (e) => {
    e.preventDefault();
    if (!validateProfessionStep()) return;
    if (Number(form.budgetMin) > Number(form.budgetMax)) {
      toast.error('Minimum budget cannot exceed maximum budget.');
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
      await refreshMe();
      toast.success('Profile ready! Showing your smartest flatmate matches.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
          <Sparkles className="h-3.5 w-3.5" /> Smart Compatibility Setup
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
          Tell us how you live
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          This helps our matching engine calculate accurate compatibility percentages for free.
        </p>
      </div>

      {/* Stepper */}
      <div className="mb-8 grid grid-cols-4 gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className="flex flex-col items-center gap-1.5 text-center"
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                idx < step
                  ? 'bg-emerald-500 text-white'
                  : idx === step
                  ? 'bg-brand-600 text-white ring-4 ring-brand-100 dark:ring-brand-950'
                  : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {idx < step ? <Check className="h-4 w-4" /> : idx + 1}
            </div>
            <span
              className={`text-[11px] font-semibold ${
                idx === step ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500'
              }`}
            >
              {label}
            </span>
          </button>
        ))}
      </div>

      <form
        onSubmit={handleFinish}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        {step === 0 && (
          <div className="space-y-5 animate-fade-up">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">
                What brings you to ROOMIXA? *
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    id: 'need_roommate',
                    title: 'I need a Roommate',
                    desc: 'Find compatible peers to share a flat with',
                  },
                  {
                    id: 'need_room',
                    title: 'I need a Room',
                    desc: 'Discover available room transfers & shared beds',
                  },
                  {
                    id: 'leaving_room',
                    title: 'I am Leaving My Room',
                    desc: 'Hand over my rented room to another student',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, userIntent: opt.id }))}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      form.userIntent === opt.id
                        ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-200 dark:border-brand-500 dark:bg-brand-950/60'
                        : 'border-slate-200 hover:border-brand-300 dark:border-slate-700'
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{opt.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <ImageUploader
              label="Upload profile photo"
              images={form.avatar}
              onChange={(url) => setForm((p) => ({ ...p, avatar: url }))}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Full Name
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                    Age
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={75}
                    required
                    value={form.age}
                    onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Non-Binary</option>
                    <option>Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Profession / Status *
                </label>
                <select
                  value={form.professionStatus}
                  onChange={(e) => setForm((p) => ({ ...p, professionStatus: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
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
                    placeholder="e.g. IIT Delhi / Amity University"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              )}

              {form.professionStatus === 'Working Professional' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                    Company Name *
                  </label>
                  <input
                    required
                    value={form.company}
                    onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                    placeholder="e.g. Razorpay / Infosys"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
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
                    placeholder="e.g. UI/UX Designer, UPSC Aspirant"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              )}
            </div>

            {form.professionStatus === 'Student' && (
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                    Course / Degree (Optional)
                  </label>
                  <input
                    value={form.course}
                    onChange={(e) => setForm((p) => ({ ...p, course: e.target.value }))}
                    placeholder="e.g. B.Tech CSE, MBA"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                    Year of Study (Optional)
                  </label>
                  <input
                    value={form.yearOfStudy}
                    onChange={(e) => setForm((p) => ({ ...p, yearOfStudy: e.target.value }))}
                    placeholder="e.g. 3rd Year"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                    College Location (Optional)
                  </label>
                  <input
                    value={form.collegeLocation}
                    onChange={(e) => setForm((p) => ({ ...p, collegeLocation: e.target.value }))}
                    placeholder="e.g. Hauz Khas, New Delhi"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
            )}

            {form.professionStatus === 'Working Professional' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                    Job Role / Designation (Optional)
                  </label>
                  <input
                    value={form.jobDesignation}
                    onChange={(e) => setForm((p) => ({ ...p, jobDesignation: e.target.value }))}
                    placeholder="e.g. Software Engineer"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                    Work Location (Optional)
                  </label>
                  <input
                    value={form.workLocation}
                    onChange={(e) => setForm((p) => ({ ...p, workLocation: e.target.value }))}
                    placeholder="e.g. Bellandur / Sector 62"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
            )}

            {(form.professionStatus === 'Freelancer' || form.professionStatus === 'Other') && (
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Work / Study Location (Optional)
                </label>
                <input
                  value={form.workLocation}
                  onChange={(e) => setForm((p) => ({ ...p, workLocation: e.target.value }))}
                  placeholder="e.g. Remote / Koramangala"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Share your work/study routine, weekend vibe, and what makes you a great flatmate..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5 animate-fade-up">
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
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Room Sharing Preference
              </label>
              <select
                value={form.roomSharingPreference}
                onChange={(e) => setForm((p) => ({ ...p, roomSharingPreference: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Any">Any</option>
                <option value="Single Room">Single Room</option>
                <option value="Double Sharing">Double Sharing</option>
                <option value="Triple Sharing">Triple Sharing</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">
                Preferred Localities in {form.city}
              </label>
              <div className="flex flex-wrap gap-2">
                {localities.map((loc) => {
                  const active = form.preferredLocalities.includes(loc);
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => toggleArrayItem('preferredLocalities', loc)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {loc}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Min Monthly Budget ({formatINR(form.budgetMin)})
                </label>
                <input
                  type="range"
                  min={3000}
                  max={60000}
                  step={500}
                  value={form.budgetMin}
                  onChange={(e) => setForm((p) => ({ ...p, budgetMin: Number(e.target.value) }))}
                  className="w-full accent-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Max Monthly Budget ({formatINR(form.budgetMax)})
                </label>
                <input
                  type="range"
                  min={4000}
                  max={80000}
                  step={500}
                  value={form.budgetMax}
                  onChange={(e) => setForm((p) => ({ ...p, budgetMax: Number(e.target.value) }))}
                  className="w-full accent-brand-600"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Move-in Timeline
                </label>
                <select
                  value={form.moveInTimeline}
                  onChange={(e) => setForm((p) => ({ ...p, moveInTimeline: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option>Immediately</option>
                  <option>Within 2 weeks</option>
                  <option>Next month</option>
                  <option>Flexible</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Move-in Date (Optional)
                </label>
                <input
                  type="date"
                  value={form.moveInDate}
                  onChange={(e) => setForm((p) => ({ ...p, moveInDate: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Move-out Date (Optional)
                </label>
                <input
                  type="date"
                  value={form.moveOutDate}
                  onChange={(e) => setForm((p) => ({ ...p, moveOutDate: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 animate-fade-up">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Food Preference
                </label>
                <select
                  value={form.foodPreference}
                  onChange={(e) => setForm((p) => ({ ...p, foodPreference: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option>Vegetarian</option>
                  <option>Non-Vegetarian</option>
                  <option>Eggetarian</option>
                  <option>Vegan</option>
                  <option>Jain</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Sleep Schedule
                </label>
                <select
                  value={form.sleepSchedule}
                  onChange={(e) => setForm((p) => ({ ...p, sleepSchedule: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option>Early Bird</option>
                  <option>Night Owl</option>
                  <option>Flexible</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Smoking
                </label>
                <select
                  value={form.smoking}
                  onChange={(e) => setForm((p) => ({ ...p, smoking: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option>Never</option>
                  <option>Occasionally</option>
                  <option>Regularly</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Drinking
                </label>
                <select
                  value={form.drinking}
                  onChange={(e) => setForm((p) => ({ ...p, drinking: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option>Never</option>
                  <option>Socially</option>
                  <option>Regularly</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Cleanliness Habit
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Neat Freak', 'Moderately Tidy', 'Relaxed'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, cleanliness: lvl }))}
                    className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                      form.cleanliness === lvl
                        ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">
                Hobbies & Interests
              </label>
              <div className="flex flex-wrap gap-2">
                {HOBBIES_LIST.map((h) => {
                  const active = form.hobbies.includes(h);
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => toggleArrayItem('hobbies', h)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {h}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 animate-fade-up">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Preferred Gender
                </label>
                <select
                  value={form.preferredGender}
                  onChange={(e) => setForm((p) => ({ ...p, preferredGender: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option>Any</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Non-Binary</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Preferred Profession
                </label>
                <select
                  value={form.preferredProfession}
                  onChange={(e) => setForm((p) => ({ ...p, preferredProfession: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option>Any</option>
                  <option>Working Professional</option>
                  <option>Student</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Kitchen / Food Rule
                </label>
                <select
                  value={form.preferredFood}
                  onChange={(e) => setForm((p) => ({ ...p, preferredFood: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option>Any</option>
                  <option>Vegetarian Only</option>
                  <option>No Preference</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">
                Preferred Roommate Traits
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  'Tidy common areas',
                  'Respects privacy',
                  'Non-smoker',
                  'Splits chores fairly',
                  'WFH friendly',
                  'Early sleeper',
                  'Pet friendly',
                  'Friendly & social',
                ].map((trait) => {
                  const active = form.preferredTraits.includes(trait);
                  return (
                    <button
                      key={trait}
                      type="button"
                      onClick={() => toggleArrayItem('preferredTraits', trait)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {trait}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 0 && !validateProfessionStep()) return;
                setStep((s) => s + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Complete Profile & View Matches
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

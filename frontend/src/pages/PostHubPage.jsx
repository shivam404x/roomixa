import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { propertyApi, userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INDIAN_CITIES, PROPERTY_TYPES, SHARING_TYPES } from '../data/indianCities';
import { ImageUploader } from '../components/common/ImageUploader';

export function PostHubPage() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('room'); // 'room' | 'need'
  const [submitting, setSubmitting] = useState(false);

  const [roomForm, setRoomForm] = useState({
    title: '',
    propertyType: '2BHK',
    sharingType: 'Single Occupancy',
    monthlyRent: '8000',
    securityDeposit: '8000',
    transferCommission: '0',
    city: user?.city || 'Gurugram',
    locality: user?.locality || user?.sector || '',
    societyName: user?.societyName || '',
    blockNumber: user?.block || '',
    images: [],
  });

  const [needForm, setNeedForm] = useState({
    userIntent: user?.userIntent || 'need_roommate',
    city: user?.city || 'Gurugram',
    societyName: user?.societyName || '',
    sector: user?.sector || '',
    budgetMax: user?.budgetMax || 12000,
    roomSharingPreference: user?.roomSharingPreference || 'Single Room',
    bio: user?.bio || '',
  });

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    if (!roomForm.societyName.trim() || !roomForm.blockNumber.trim()) {
      toast.error('Please enter Society & Block name.');
      return;
    }
    const cleanCommission = Number(roomForm.transferCommission || 0);
    if (cleanCommission < 0 || cleanCommission > 1500) {
      toast.error('Commission must be ₹0 – ₹1,500.');
      return;
    }

    setSubmitting(true);
    try {
      await propertyApi.create({
        listingCategory: 'room_transfer',
        studentName: user?.fullName || 'Verified Student',
        college: user?.college || user?.organization || '',
        title:
          roomForm.title.trim() ||
          `${roomForm.propertyType} Room Transfer in ${roomForm.societyName}`,
        propertyType: roomForm.propertyType,
        sharingType: roomForm.sharingType,
        occupancyType:
          roomForm.sharingType === 'Single Occupancy' ? 'Private Room' : 'Shared Room',
        furnishing: 'Fully Furnished',
        monthlyRent: Number(roomForm.monthlyRent),
        securityDeposit: Number(roomForm.securityDeposit || roomForm.monthlyRent),
        transferCommission: cleanCommission,
        city: roomForm.city,
        locality: roomForm.locality.trim() || roomForm.societyName.trim(),
        sector: roomForm.locality.trim() || roomForm.societyName.trim(),
        societyName: roomForm.societyName.trim(),
        blockNumber: roomForm.blockNumber.trim(),
        totalRooms: 2,
        availableRooms: 1,
        availableFrom: new Date().toISOString().slice(0, 10),
        images: roomForm.images,
        status: 'available',
      });
      toast.success('Room Transfer posted!');
      navigate('/room-transfer');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post room transfer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNeedSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await userApi.updateProfile({
        userIntent: needForm.userIntent,
        city: needForm.city,
        societyName: needForm.societyName.trim(),
        sector: needForm.sector.trim() || needForm.societyName.trim(),
        locality: needForm.sector.trim() || needForm.societyName.trim(),
        budgetMax: Number(needForm.budgetMax),
        roomSharingPreference: needForm.roomSharingPreference,
        bio: needForm.bio.trim(),
        onboardingCompleted: true,
      });
      if (data.user) setUser(data.user);
      toast.success('Roommate need posted!');
      navigate('/roommates');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post roommate need.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl pb-8">
      {/* 2 Underline Tabs: Post Room | Post Need */}
      <div className="grid grid-cols-2 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setTab('room')}
          className={`border-b-2 py-3 text-sm font-bold transition ${
            tab === 'room'
              ? 'border-[#0D9458] text-[#0D9458]'
              : 'border-transparent text-slate-500'
          }`}
        >
          Post Room
        </button>
        <button
          type="button"
          onClick={() => setTab('need')}
          className={`border-b-2 py-3 text-sm font-bold transition ${
            tab === 'need'
              ? 'border-[#0D9458] text-[#0D9458]'
              : 'border-transparent text-slate-500'
          }`}
        >
          Post Need
        </button>
      </div>

      <div className="px-4 pt-4">
        {tab === 'room' ? (
          <form onSubmit={handleRoomSubmit} className="space-y-3.5">
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
              <ImageUploader
                max={5}
                value={roomForm.images}
                onChange={(images) => setRoomForm((p) => ({ ...p, images }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Room Type
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={roomForm.propertyType}
                  onChange={(e) => setRoomForm((p) => ({ ...p, propertyType: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={roomForm.sharingType}
                  onChange={(e) => setRoomForm((p) => ({ ...p, sharingType: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  {SHARING_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Rent (₹ /mo)
                </label>
                <input
                  type="number"
                  required
                  min={1000}
                  value={roomForm.monthlyRent}
                  onChange={(e) => setRoomForm((p) => ({ ...p, monthlyRent: e.target.value }))}
                  placeholder="Enter Rent"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Commission (≤₹1,500)
                </label>
                <input
                  type="number"
                  min={0}
                  max={1500}
                  value={roomForm.transferCommission}
                  onChange={(e) =>
                    setRoomForm((p) => ({ ...p, transferCommission: e.target.value }))
                  }
                  placeholder="0"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                City &amp; Location
              </label>
              <select
                value={roomForm.city}
                onChange={(e) => setRoomForm((p) => ({ ...p, city: e.target.value }))}
                className="mb-2.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  value={roomForm.societyName}
                  onChange={(e) => setRoomForm((p) => ({ ...p, societyName: e.target.value }))}
                  placeholder="Society Name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <input
                  required
                  value={roomForm.blockNumber}
                  onChange={(e) => setRoomForm((p) => ({ ...p, blockNumber: e.target.value }))}
                  placeholder="Block / Tower"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <input
              value={roomForm.title}
              onChange={(e) => setRoomForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Title (optional)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0D9458] py-3.5 text-sm font-bold text-white shadow-sm disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Post Room Transfer
            </button>
          </form>
        ) : (
          <form onSubmit={handleNeedSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                What do you need?
              </label>
              <select
                value={needForm.userIntent}
                onChange={(e) => setNeedForm((p) => ({ ...p, userIntent: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="need_roommate">I need a Roommate</option>
                <option value="need_room">I need a Room</option>
                <option value="leaving_room">Leaving Room / Transfer</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  City
                </label>
                <select
                  value={needForm.city}
                  onChange={(e) => setNeedForm((p) => ({ ...p, city: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Max Budget (₹)
                </label>
                <input
                  type="number"
                  required
                  min={2000}
                  value={needForm.budgetMax}
                  onChange={(e) => setNeedForm((p) => ({ ...p, budgetMax: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <input
              required
              value={needForm.societyName}
              onChange={(e) => setNeedForm((p) => ({ ...p, societyName: e.target.value }))}
              placeholder="Society / Locality (e.g. DLF Phase 3)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />

            <textarea
              rows={3}
              value={needForm.bio}
              onChange={(e) => setNeedForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Short bio & lifestyle preferences..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0D9458] py-3.5 text-sm font-bold text-white shadow-sm disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Post Roommate Need
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

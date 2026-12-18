import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Edit3, Trash2, Building2, Eye, CheckCircle2, Loader2 } from 'lucide-react';
import { propertyApi, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  INDIAN_CITIES,
  PROPERTY_TYPES,
  SHARING_TYPES,
  POPULAR_COLLEGES,
  FURNISHING_OPTIONS,
  OCCUPANCY_TYPES,
  AMENITIES_LIST,
  NEARBY_FACILITIES_LIST,
  formatINR,
  getCityCoords,
  getLocalitiesForCity,
} from '../data/indianCities';
import { Modal } from '../components/common/Modal';
import { ImageUploader } from '../components/common/ImageUploader';
import { MapView } from '../components/common/MapView';
import { EmptyState } from '../components/common/EmptyState';
import { LocationSelector } from '../components/common/LocationSelector';

const EMPTY_FORM = {
  listingCategory: 'room_transfer',
  title: '',
  description: '',
  propertyType: '2BHK',
  sharingType: 'Single Occupancy',
  furnishing: 'Semi-Furnished',
  monthlyRent: 14000,
  securityDeposit: 30000,
  maintenanceCharges: 1000,
  transferCommission: 0,
  totalRooms: 2,
  availableRooms: 1,
  occupancyType: 'Private Room',
  preferredGender: 'Any',
  availableFrom: new Date().toISOString().slice(0, 10),
  country: 'India',
  state: 'Karnataka',
  city: 'Bengaluru',
  sector: 'Koramangala',
  locality: 'Koramangala',
  societyName: '',
  blockNumber: '',
  floorNumber: '',
  college: '',
  allowWhatsapp: true,
  whatsappNumber: '',
  address: '',
  landmark: '',
  coordinates: { lat: 12.9352, lng: 77.6245 },
  nearbyFacilities: ['Metro Station', 'Supermarket'],
  amenities: ['WiFi', 'Washing Machine', 'Fridge', 'Kitchen'],
  images: [],
};

export function MyListingsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadListings = async () => {
    setLoading(true);
    try {
      const { data } = await propertyApi.mine();
      const props = data.properties || [];
      setListings(props);
      const editId = searchParams.get('edit');
      if (editId) {
        const match = props.find((p) => p._id === editId);
        if (match) {
          openEdit(match);
          setSearchParams({});
        }
      }
    } catch {
      toast.error('Failed to fetch your listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  const openCreate = () => {
    const city = user?.city || 'Bengaluru';
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      country: user?.country || 'India',
      state: user?.state || '',
      city,
      sector: user?.sector || user?.locality || getLocalitiesForCity(city)[0] || '',
      locality: user?.locality || user?.sector || getLocalitiesForCity(city)[0] || '',
      societyName: user?.societyName || '',
      blockNumber: user?.block || '',
      floorNumber: user?.floor || '',
      coordinates: null,
    });
    setModalOpen(true);
  };

  const openEdit = (prop) => {
    setEditingId(prop._id);
    setForm({
      ...EMPTY_FORM,
      ...prop,
      country: prop.country || 'India',
      state: prop.state || '',
      sector: prop.sector || prop.locality || '',
      locality: prop.locality || prop.sector || '',
      societyName: prop.societyName || '',
      blockNumber: prop.blockNumber || '',
      floorNumber: prop.floorNumber || '',
      availableFrom: prop.availableFrom
        ? new Date(prop.availableFrom).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const toggleArr = (key, val) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val],
    }));
  };

  const handleSave = async (e, overrideStatus = null) => {
    e?.preventDefault();
    if (!form.societyName?.trim()) {
      toast.error('Please select or add a Society / Apartment name.');
      return;
    }
    if (!form.blockNumber?.trim()) {
      toast.error('Please enter a Block number.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        ...(overrideStatus ? { status: overrideStatus } : {}),
        country: (form.country || 'India').trim(),
        state: (form.state || '').trim(),
        city: (form.city || '').trim(),
        sector: (form.sector || form.locality || '').trim(),
        locality: (form.locality || form.sector || '').trim(),
        societyName: form.societyName.trim(),
        blockNumber: form.blockNumber.trim(),
        floorNumber: (form.floorNumber || '').trim(),
        monthlyRent: Number(form.monthlyRent),
        securityDeposit: Number(form.securityDeposit),
        maintenanceCharges: Number(form.maintenanceCharges),
        transferCommission: Math.min(1500, Math.max(0, Number(form.transferCommission || 0))),
        totalRooms: Number(form.totalRooms),
        availableRooms: Number(form.availableRooms),
      };
      if (editingId) {
        await propertyApi.update(editingId, payload);
        toast.success('Listing updated!');
      } else {
        await propertyApi.create(payload);
        toast.success(
          overrideStatus === 'draft' ? 'Saved listing as draft!' : 'Property posted for free!'
        );
      }
      setModalOpen(false);
      loadListings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property listing?')) return;
    try {
      await propertyApi.remove(id);
      toast.success('Listing deleted.');
      loadListings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    }
  };

  const updateListingStatus = async (prop, nextStatus) => {
    try {
      await propertyApi.update(prop._id, { status: nextStatus });
      toast.success(`Listing marked ${nextStatus.replace(/_/g, ' ')}.`);
      loadListings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status.');
    }
  };

  const handleRenew = async (prop) => {
    try {
      const { data } = await propertyApi.renew(prop._id, 30);
      toast.success(data.message);
      loadListings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not renew listing.');
    }
  };

  const localities = getLocalitiesForCity(form.city);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            My Room Transfers
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Post or manage your outgoing student room transfer listings — 100% free, zero brokerage.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Post Room Transfer
        </button>
      </div>

      <div className="mt-8 space-y-4">
        {loading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="You haven't posted any room transfers yet"
            description="Moving out of your rented room? Post your room transfer in 90 seconds so another student can take it over."
            action={
              <button
                onClick={openCreate}
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Post Room Transfer Free
              </button>
            }
          />
        ) : (
          listings.map((prop) => (
            <div
              key={prop._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-4">
                <img
                  src={
                    resolveMediaUrl(prop.images?.[0]?.url) ||
                    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={prop.title}
                  className="h-20 w-28 shrink-0 rounded-xl object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        prop.status === 'available'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : prop.status === 'reserved'
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : prop.status === 'rejected' || prop.status === 'flagged'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : prop.status === 'transferred'
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      {prop.status.replace(/_/g, ' ')}
                    </span>
                    {prop.ownerApprovalStatus && prop.ownerApprovalStatus !== 'not_requested' && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Owner Approval: {prop.ownerApprovalStatus}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-brand-600">
                      {formatINR(prop.monthlyRent)}/mo
                    </span>
                  </div>
                  <Link
                    to={`/flats/${prop._id}`}
                    className="mt-1 block text-base font-bold hover:text-brand-600"
                  >
                    {prop.title}
                  </Link>
                  {prop.moderationNote && (
                    <p className="mt-0.5 text-xs font-medium text-rose-600">
                      Note: {prop.moderationNote}
                    </p>
                  )}
                  <p className="text-xs text-slate-500">
                    {prop.locality}, {prop.city} • {prop.availableRooms}/{prop.totalRooms} rooms •{' '}
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" /> {prop.viewsCount} views
                    </span>
                    {prop.transferStage && (
                      <>
                        {' '}
                        • Stage:{' '}
                        <strong className="text-brand-700 dark:text-brand-400">
                          {prop.transferStage.replace(/_/g, ' ')}
                        </strong>
                      </>
                    )}
                    {prop.expiresAt && (
                      <>
                        {' '}
                        • Expires{' '}
                        {new Date(prop.expiresAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {['draft', 'pending_verification', 'expired'].includes(prop.status) && (
                  <button
                    onClick={() => updateListingStatus(prop, 'available')}
                    className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    Publish Listing
                  </button>
                )}
                {!['transferred', 'occupied', 'draft', 'rejected'].includes(prop.status) && (
                  <button
                    onClick={() => handleRenew(prop)}
                    className="inline-flex items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    Renew +30d
                  </button>
                )}
                {prop.status === 'available' && (
                  <button
                    onClick={() => updateListingStatus(prop, 'reserved')}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    Reserve
                  </button>
                )}
                {prop.status === 'reserved' && (
                  <button
                    onClick={() => updateListingStatus(prop, 'available')}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                  >
                    Release Hold
                  </button>
                )}
                {['available', 'reserved', 'occupied'].includes(prop.status) && (
                  <button
                    onClick={() =>
                      updateListingStatus(prop, prop.status === 'occupied' ? 'available' : 'occupied')
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    {prop.status === 'occupied' ? 'Mark Available' : 'Mark Occupied'}
                  </button>
                )}
                <button
                  onClick={() => openEdit(prop)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(prop._id)}
                  className="rounded-xl border border-slate-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:hover:bg-rose-950/40"
                  title="Delete listing"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Property Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Room Transfer Listing' : 'Post a Student Room Transfer (Free)'}
        subtitle="Final room transfer is always subject to property owner approval."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Room Sharing Type
              </label>
              <select
                value={form.sharingType}
                onChange={(e) => setForm((p) => ({ ...p, sharingType: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {SHARING_TYPES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                College / University
              </label>
              <input
                list="my-listing-colleges"
                value={form.college}
                onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))}
                placeholder="e.g. IIT Delhi, Amity Noida"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Listing Title
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Master Bedroom with Balcony in 3BHK — Koramangala 4th Block"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <datalist id="my-listing-colleges">
              {POPULAR_COLLEGES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Property Type
              </label>
              <select
                value={form.propertyType}
                onChange={(e) => setForm((p) => ({ ...p, propertyType: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Occupancy
              </label>
              <select
                value={form.occupancyType}
                onChange={(e) => setForm((p) => ({ ...p, occupancyType: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {OCCUPANCY_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Furnishing
              </label>
              <select
                value={form.furnishing}
                onChange={(e) => setForm((p) => ({ ...p, furnishing: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                {FURNISHING_OPTIONS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Monthly Rent (₹)
              </label>
              <input
                type="number"
                required
                min={1000}
                value={form.monthlyRent}
                onChange={(e) => setForm((p) => ({ ...p, monthlyRent: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.securityDeposit}
                onChange={(e) => setForm((p) => ({ ...p, securityDeposit: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Maintenance (₹/mo)
              </label>
              <input
                type="number"
                min={0}
                value={form.maintenanceCharges}
                onChange={(e) => setForm((p) => ({ ...p, maintenanceCharges: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Tenant Commission (≤₹1,500)
              </label>
              <input
                type="number"
                min={0}
                max={1500}
                value={form.transferCommission}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    transferCommission: Math.min(1500, Math.max(0, Number(e.target.value || 0))),
                  }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Total Rooms
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={form.totalRooms}
                onChange={(e) => setForm((p) => ({ ...p, totalRooms: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Available Rooms
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={form.availableRooms}
                onChange={(e) => setForm((p) => ({ ...p, availableRooms: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Tenant Gender
              </label>
              <select
                value={form.preferredGender}
                onChange={(e) => setForm((p) => ({ ...p, preferredGender: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option>Any</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Available From
              </label>
              <input
                type="date"
                value={form.availableFrom}
                onChange={(e) => setForm((p) => ({ ...p, availableFrom: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <LocationSelector
            requireSocietyAndBlock
            showFloor
            value={{
              country: form.country,
              state: form.state,
              city: form.city,
              sector: form.sector || form.locality,
              locality: form.locality,
              societyName: form.societyName,
              block: form.blockNumber,
              floor: form.floorNumber,
              coordinates: form.coordinates,
            }}
            onChange={(loc) =>
              setForm((p) => ({
                ...p,
                country: loc.country,
                state: loc.state,
                city: loc.city,
                sector: loc.sector,
                locality: loc.locality,
                societyName: loc.societyName,
                blockNumber: loc.block,
                floorNumber: loc.floor,
                coordinates: loc.coordinates,
              }))
            }
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Street / Society name"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              value={form.landmark}
              onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
              placeholder="Landmark (e.g. 500m from Metro)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="tel"
              maxLength={10}
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm((p) => ({ ...p, whatsappNumber: e.target.value.replace(/\D/g, '') }))
              }
              placeholder="WhatsApp (optional 10-digit)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
              Pin Exact Location on OpenStreetMap (click anywhere on map)
            </label>
            <MapView
              pickerMode
              center={form.coordinates}
              selectedCoords={form.coordinates}
              onPickCoords={(coords) => setForm((p) => ({ ...p, coordinates: coords }))}
              zoom={12}
              heightClass="h-48"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Describe room sunlight, existing flatmates, utility split, and house rules..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <ImageUploader
            multiple
            label="Upload Property Photos"
            images={form.images}
            onChange={(imgs) => setForm((p) => ({ ...p, images: imgs }))}
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
              Amenities
            </label>
            <div className="flex flex-wrap gap-1.5">
              {AMENITIES_LIST.map((a) => {
                const active = form.amenities.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleArr('amenities', a)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700'
                    }`}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
              Nearby Facilities
            </label>
            <div className="flex flex-wrap gap-1.5">
              {NEARBY_FACILITIES_LIST.map((f) => {
                const active = form.nearbyFacilities.includes(f);
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggleArr('nearbyFacilities', f)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700'
                    }`}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
            {!editingId && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(null, 'draft')}
                className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-60"
              >
                Save Draft
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? 'Save Changes' : 'Publish Free Listing'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Users,
  Calendar,
  ShieldCheck,
  MessageSquare,
  Flag,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { propertyApi, messageApi, userApi, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../data/indianCities';
import { MapView } from '../components/common/MapView';
import {
  VerificationBadge,
  VerifiedStudentBadge,
  VerifiedPropertyBadge,
  RoomTransferBadge,
} from '../components/common/Badge';
import { CompatibilityRing } from '../components/common/CompatibilityRing';
import { ReportModal } from '../components/common/ReportModal';
import {
  PhoneCall,
  GraduationCap,
  Building,
  Layers,
  Bookmark,
  Heart,
  Wifi,
  Wind,
  Car,
  BadgeCheck,
} from 'lucide-react';
import { useAppMode } from '../utils/appMode';

export function PropertyDetailsPage() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const isApp = useAppMode();
  const [savedFlag, setSavedFlag] = useState(false);

  const [data, setData] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    propertyApi
      .getById(id)
      .then((res) => setData(res.data))
      .catch(() => {
        toast.error('Property listing not found.');
        navigate('/flats');
      })
      .finally(() => setLoading(false));
  }, [id, navigate, toast]);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const { property, ownerCompatibility } = data;
  const photos =
    property.images?.length > 0
      ? property.images
      : [
          {
            url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
          },
        ];

  const isOwner = user?._id === property.owner?._id;
  const isSaved = savedFlag || Boolean(user?.savedProperties?.includes(property._id));

  const handleToggleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const { data: res } = await userApi.toggleSaveProperty(property._id);
      setSavedFlag(res.isSaved);
      setUser?.((prev) =>
        prev ? { ...prev, savedProperties: res.savedProperties } : prev
      );
      toast.success(res.isSaved ? 'Saved' : 'Removed from saved');
    } catch {
      toast.error('Could not update saved list.');
    }
  };

  const handleContactOwner = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res =
        property.listingCategory === 'room_transfer'
          ? await propertyApi.enquire(property._id)
          : await messageApi.startConversation(property.owner._id, property._id);
      if (res.data.property) {
        setData((prev) => ({ ...prev, property: res.data.property }));
      }
      navigate(`/messages?c=${res.data.conversationId || res.data.conversation?._id}&share=${property._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not open chat with owner.');
    }
  };

  const handleWorkflowUpdate = async (stage, extra = {}) => {
    try {
      const { data: resData } = await propertyApi.updateWorkflow(property._id, {
        ...(stage ? { stage } : {}),
        ...extra,
      });
      setData((prev) => ({ ...prev, property: resData.property }));
      toast.success(resData.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update transfer stage.');
    }
  };

  const TRANSFER_STAGES = [
    { key: 'listing_created', label: 'Listing Created' },
    { key: 'enquiry_received', label: 'Enquiry Received' },
    { key: 'visit_scheduled', label: 'Visit Scheduled' },
    { key: 'owner_approval_pending', label: 'Owner Approval Pending' },
    { key: 'owner_approval_confirmed', label: 'Owner Approval Confirmed' },
    { key: 'handover_completed', label: 'Handover Completed' },
    { key: 'listing_transferred', label: 'Listing Transferred' },
  ];
  const currentStageIdx = Math.max(
    0,
    TRANSFER_STAGES.findIndex((s) => s.key === (property.transferStage || 'listing_created'))
  );

  const handleWhatsapp = () => {
    if (!user) {
      toast.info('Sign in with email or Gmail to contact directly on WhatsApp.');
      navigate('/login');
      return;
    }
    const digits = (property.whatsappNumber || '').replace(/\D/g, '');
    if (!digits) return handleContactOwner();
    const phone = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Hi ${property.studentName || property.owner?.fullName}, I found "${property.title}" on ROOMIXA. Is it still available?`
    );
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  if (isApp) {
    const formattedType = String(property.propertyType || 'Room').replace(/(\d)(BHK|RK)/i, '$1 $2');
    const subTag = property.furnishing || property.sharingType || 'Transfer';
    const amenityList = property.amenities || [];
    const ownerName = property.studentName || property.owner?.fullName || 'Verified Member';

    return (
      <div className="mx-auto max-w-2xl px-4 pb-6 pt-2">
        <div className="relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
          <img
            src={
              resolveMediaUrl(photos[activePhoto]?.url) ||
              'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80'
            }
            alt={property.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80';
            }}
            className="h-52 w-full object-cover"
          />
          <button
            type="button"
            onClick={handleToggleSave}
            aria-label="Save room"
            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm ${
              isSaved ? 'text-rose-500' : 'text-slate-700'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
          {photos.length > 1 && (
            <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1.5">
              {photos.slice(0, 5).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  aria-label={`Photo ${idx + 1}`}
                  className={`h-1.5 rounded-full transition ${
                    activePhoto === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-4">
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatINR(property.monthlyRent)}{' '}
            <span className="text-sm font-semibold text-slate-500">/mo</span>
          </p>
          <p className="mt-1 text-base font-bold text-slate-800 dark:text-slate-100">
            {formattedType} | {subTag}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-[#13A161]" />
            {[property.societyName, property.locality, property.city].filter(Boolean).join(' • ')}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2.5">
          {[
            { label: 'WiFi', icon: Wifi },
            { label: 'AC', icon: Wind },
            { label: 'Parking', icon: Car },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-slate-100 bg-white py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <Icon className="h-4.5 w-4.5 text-[#137AE5]" />
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {item.label}
                </span>
              </div>
            );
          })}
          <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-slate-100 bg-white py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-sm font-extrabold text-[#137AE5]">
              +{Math.max(1, amenityList.length - 3)}
            </span>
            <span className="text-[11px] font-bold text-slate-500">More</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-100 bg-white p-3.5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <span className="text-slate-400">Deposit</span>
            <p className="font-extrabold text-slate-900 dark:text-white">
              {formatINR(property.securityDeposit)}
            </p>
          </div>
          <div>
            <span className="text-slate-400">Commission (Max ₹1,500)</span>
            <p className="font-extrabold text-[#0D9458]">
              {Number(property.transferCommission) > 0
                ? formatINR(property.transferCommission)
                : '₹0 Free'}
            </p>
          </div>
        </div>

        {property.owner && (
          <div className="mt-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">Owner Details</p>
            <Link
              to={`/roommates/${property.owner._id}`}
              className="mt-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={
                    resolveMediaUrl(property.owner.avatar) ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      ownerName
                    )}&background=0D9458&color=fff`
                  }
                  alt={ownerName}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      ownerName
                    )}&background=0D9458&color=fff`;
                  }}
                  className="h-11 w-11 rounded-full object-cover"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {ownerName}
                    </p>
                    <BadgeCheck className="h-4 w-4 text-[#137AE5]" />
                  </div>
                  <p className="text-xs text-slate-500">
                    {property.owner.professionStatus || 'Verified Member'}
                  </p>
                </div>
              </div>
            </Link>
          </div>
        )}

        <div className="mt-5 space-y-2.5">
          {isOwner ? (
            <Link
              to="/my-transfers"
              className="flex w-full items-center justify-center rounded-2xl bg-[#137AE5] py-3.5 text-sm font-bold text-white"
            >
              Manage My Listing
            </Link>
          ) : (
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handleContactOwner}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#137AE5] py-3.5 text-sm font-bold text-white shadow-sm"
              >
                <MessageSquare className="h-4 w-4" /> Contact Owner
              </button>
              {property.allowWhatsapp && (
                <button
                  type="button"
                  onClick={handleWhatsapp}
                  aria-label="WhatsApp"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#13A161] bg-[#E8F8F0] text-[#13A161]"
                >
                  <PhoneCall className="h-5 w-5" />
                </button>
              )}
            </div>
          )}

          {user && !isOwner && (
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-semibold text-slate-500"
            >
              <Flag className="h-3.5 w-3.5" /> Report Listing
            </button>
          )}
        </div>

        <ReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="property"
          targetId={property._id}
          targetLabel={property.title}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" /> Back to flats
      </button>

      {/* Gallery */}
      <div className="grid gap-3 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-3xl bg-slate-100 lg:col-span-3 dark:bg-slate-800">
          <img
            src={resolveMediaUrl(photos[activePhoto]?.url)}
            alt={property.title}
            className="h-[340px] w-full object-cover sm:h-[430px]"
          />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-slate-900/90 px-3.5 py-1 text-xs font-extrabold text-white shadow-md backdrop-blur-sm">
              {String(property.propertyType || 'Room').replace(/(\d)(BHK)/i, '$1 $2')} •{' '}
              {property.sharingType || property.occupancyType}
            </span>
            <span className="rounded-full bg-emerald-600/95 px-3 py-1 text-xs font-bold text-white shadow-md">
              {Number(property.transferCommission) > 0
                ? `Tenant Handover Commission: ${formatINR(property.transferCommission)} (≤₹1,500)`
                : '₹0 Handover Fee'}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 lg:grid-cols-1 lg:grid-rows-3">
          {photos.slice(0, 3).map((img, i) => (
            <button
              key={i}
              onClick={() => setActivePhoto(i)}
              className={`overflow-hidden rounded-2xl border-2 transition ${
                activePhoto === i ? 'border-brand-500' : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <img
                src={resolveMediaUrl(img.url)}
                alt={`Preview ${i + 1}`}
                className="h-24 w-full object-cover lg:h-full"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Split */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {property.listingCategory === 'room_transfer' && <RoomTransferBadge />}
              {property.owner?.isStudentVerified && <VerifiedStudentBadge />}
              {property.isVerifiedProperty && <VerifiedPropertyBadge />}
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                Zero Brokerage • 100% Free Contact
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {property.propertyType} • {property.sharingType || property.occupancyType}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              {property.title}
            </h1>

            <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
              <MapPin className="h-4 w-4 text-brand-500" />
              {property.societyName ? `${property.societyName}, ` : ''}
              {property.address ? `${property.address}, ` : ''}
              {property.locality}, {property.city}
              {property.landmark ? ` • ${property.landmark}` : ''}
            </p>
            {property.college && (
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-400">
                <GraduationCap className="h-4 w-4" />
                College / University: {property.college}
              </p>
            )}
          </div>

          {/* Key Specs */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="text-xs text-slate-500">Society / Block / Floor</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold">
                <Layers className="h-4 w-4 text-brand-500" />
                {[property.blockNumber, property.floorNumber].filter(Boolean).join(' • ') ||
                  `${property.availableRooms}/${property.totalRooms} rooms`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Sharing &amp; Gender</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold">
                <Users className="h-4 w-4 text-brand-500" />
                {property.sharingType || property.occupancyType} ({property.preferredGender})
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Available From</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold">
                <Calendar className="h-4 w-4 text-brand-500" />
                {new Date(property.availableFrom).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                })}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Furnishing</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-brand-600">
                <Building className="h-4 w-4" />
                {property.furnishing}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold">About this flat</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {property.description}
            </p>
          </div>

          {/* Room Transfer Workflow Stepper */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Room Transfer Progress
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Status: {property.status?.replace(/_/g, ' ')}
                </span>
                {property.ownerApprovalStatus && property.ownerApprovalStatus !== 'not_requested' && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold uppercase text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    Owner: {property.ownerApprovalStatus}
                  </span>
                )}
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                  {TRANSFER_STAGES[currentStageIdx]?.label}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-7">
              {TRANSFER_STAGES.map((st, idx) => {
                const done = idx <= currentStageIdx;
                return (
                  <div
                    key={st.key}
                    className={`rounded-xl border p-2 text-center text-[11px] font-bold transition ${
                      done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40'
                    }`}
                  >
                    <p className="text-[10px] opacity-75">Step {idx + 1}</p>
                    <p className="mt-0.5 leading-tight">{st.label}</p>
                  </div>
                );
              })}
            </div>

            {(isOwner || (property.transferCandidate && property.transferCandidate._id === user?._id)) && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                {currentStageIdx < 2 && (
                  <button
                    type="button"
                    onClick={() => handleWorkflowUpdate('visit_scheduled')}
                    className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100"
                  >
                    Schedule Visit
                  </button>
                )}
                {currentStageIdx < 3 && (
                  <button
                    type="button"
                    onClick={() => handleWorkflowUpdate('owner_approval_pending')}
                    className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                  >
                    Request Owner Approval
                  </button>
                )}
                {isOwner && currentStageIdx < 4 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleWorkflowUpdate('owner_approval_confirmed', { markReserved: true })
                      }
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Confirm Owner Approval &amp; Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleWorkflowUpdate(null, { ownerApprovalDecision: 'rejected' })
                      }
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      Owner Declined
                    </button>
                  </>
                )}
                {isOwner && property.ownerApprovalConfirmedAt && currentStageIdx === 4 && (
                  <button
                    type="button"
                    onClick={() => handleWorkflowUpdate('handover_completed')}
                    className="rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Mark Handover Completed
                  </button>
                )}
                {isOwner && property.handoverCompletedAt && currentStageIdx === 5 && (
                  <button
                    type="button"
                    onClick={() => handleWorkflowUpdate('listing_transferred')}
                    className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Complete Listing Transfer
                  </button>
                )}
              </div>
            )}

            <p className="mt-3 text-[11px] font-medium text-slate-500">
              * Final room transfer depends strictly on the property owner&apos;s approval and applicable rental agreement.
            </p>
          </div>

          {/* Amenities & Nearby */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold">Amenities</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(property.amenities || []).map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> {a}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold">Nearby Facilities</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(property.nearbyFacilities || []).map((n) => (
                  <span
                    key={n}
                    className="rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Map */}
          {property.coordinates?.lat && (
            <div>
              <h2 className="mb-3 text-lg font-bold">Location on Map</h2>
              <MapView
                properties={[property]}
                center={property.coordinates}
                zoom={14}
                heightClass="h-[320px]"
              />
            </div>
          )}
        </div>

        {/* Right Sticky Pricing & Owner Card */}
        <div className="space-y-5">
          <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {formatINR(property.monthlyRent)}
                  <span className="text-sm font-medium text-slate-500"> / month</span>
                </p>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                ₹0 Brokerage
              </span>
            </div>

            <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-sm dark:bg-slate-800/60">
              <div className="flex justify-between">
                <span className="text-slate-500">Security Deposit</span>
                <span className="font-bold">{formatINR(property.securityDeposit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Maintenance</span>
                <span className="font-bold">
                  {property.maintenanceCharges > 0
                    ? `${formatINR(property.maintenanceCharges)}/mo`
                    : 'Included / Split'}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200/80 pt-2 dark:border-slate-700">
                <span className="text-slate-500">Tenant Commission (Max ₹1,500)</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  {Number(property.transferCommission) > 0
                    ? `${formatINR(property.transferCommission)} (to outgoing tenant)`
                    : '₹0 (No Commission)'}
                </span>
              </div>
            </div>

            {/* Listing Owner */}
            {property.owner && (
              <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Posted By
                </p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <Link
                    to={`/flatmates/${property.owner._id}`}
                    className="flex items-center gap-3"
                  >
                    <img
                      src={
                        resolveMediaUrl(property.owner.avatar) ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(property.owner.fullName)}&background=f43f5e&color=fff`
                      }
                      alt={property.owner.fullName}
                      className="h-12 w-12 rounded-2xl object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 hover:text-brand-600 dark:text-white">
                          {property.owner.fullName}
                        </span>
                        <VerificationBadge status={property.owner.verificationStatus} size="xs" />
                      </div>
                      <p className="text-xs text-slate-500">{property.owner.professionStatus}</p>
                    </div>
                  </Link>
                  {ownerCompatibility?.hasSufficientData && !isOwner && (
                    <CompatibilityRing score={ownerCompatibility.score} size={44} />
                  )}
                </div>
              </div>
            )}

            <div className="mt-6 space-y-2.5">
              {isOwner ? (
                <Link
                  to="/my-listings"
                  className="flex w-full items-center justify-center rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
                >
                  Manage This Listing
                </Link>
              ) : (
                <>
                  {property.allowWhatsapp && (
                    <button
                      onClick={handleWhatsapp}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                      <PhoneCall className="h-4 w-4" /> WhatsApp Student Directly
                    </button>
                  )}
                  <button
                    onClick={handleContactOwner}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    <MessageSquare className="h-4 w-4" /> In-App Chat (Free)
                  </button>
                </>
              )}

              {user && !isOwner && (
                <button
                  onClick={() => setReportOpen(true)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-500 hover:text-rose-600 dark:border-slate-700"
                >
                  <Flag className="h-3.5 w-3.5" /> Report suspicious listing
                </button>
              )}

              <p className="rounded-xl bg-amber-50 px-3 py-2 text-center text-[11px] font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                Note: Final room transfer is subject to property owner approval.
              </p>
              <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                Zero brokerage • Never pay advance before visiting.
              </p>
            </div>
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
    </div>
  );
}

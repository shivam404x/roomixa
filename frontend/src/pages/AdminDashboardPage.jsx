import { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Users,
  Building2,
  CheckCircle2,
  Ban,
  Trash2,
  UserCheck,
  XCircle,
  BarChart3,
  ClipboardList,
  MapPin,
  FileCheck,
} from 'lucide-react';
import { adminApi, resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../data/indianCities';
import { useAppMode } from '../utils/appMode';

export function AdminDashboardPage() {
  const toast = useToast();
  const isApp = useAppMode();
  const [tab, setTab] = useState('reports');
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [societies, setSocieties] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [logs, setLogs] = useState([]);
  const [coordDrafts, setCoordDrafts] = useState({});

  const loadAll = async () => {
    try {
      const [s, r, u, p, soc, ver, logRes] = await Promise.all([
        adminApi.stats(),
        adminApi.reports('all'),
        adminApi.users({}),
        adminApi.properties('all'),
        adminApi.societies('all'),
        adminApi.verifications('all'),
        adminApi.logs(),
      ]);
      setStats(s.data.stats);
      setReports(r.data.reports || []);
      setUsers(u.data.users || []);
      setProperties(p.data.properties || []);
      const socList = soc.data.societies || [];
      setSocieties(socList);
      setVerifications(ver.data.requests || []);
      setLogs(logRes.data.logs || []);
      setCoordDrafts((prev) => {
        const next = { ...prev };
        for (const item of socList) {
          if (!next[item._id]) {
            next[item._id] = {
              lat: item.latitude ?? '',
              lng: item.longitude ?? '',
              sector: item.sector || item.locality || '',
            };
          }
        }
        return next;
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load moderation data.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleReportAction = async (id, status, action = 'none') => {
    try {
      await adminApi.moderateReport(id, { status, action });
      toast.success(`Report marked as ${status}`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Moderation action failed.');
    }
  };

  const handleUserModeration = async (id, payload) => {
    try {
      await adminApi.moderateUser(id, payload);
      toast.success('User moderation updated.');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update user.');
    }
  };

  const handlePropertyModeration = async (id, statusOrPayload) => {
    const payload = typeof statusOrPayload === 'string' ? { status: statusOrPayload } : statusOrPayload;
    try {
      await adminApi.moderateProperty(id, payload);
      toast.success(`Listing marked ${payload.status || 'updated'}.`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update property.');
    }
  };

  const handleSocietyModeration = async (id, verificationStatusOrPayload) => {
    const payload =
      typeof verificationStatusOrPayload === 'string'
        ? { verificationStatus: verificationStatusOrPayload }
        : verificationStatusOrPayload;
    try {
      await adminApi.moderateSociety(id, payload);
      toast.success(
        payload.verificationStatus
          ? `Society marked ${payload.verificationStatus}.`
          : 'Society coordinates saved.'
      );
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update society.');
    }
  };

  const handleVerificationReview = async (id, status) => {
    try {
      await adminApi.reviewVerification(id, { status });
      toast.success(`Verification request ${status}.`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not review verification request.');
    }
  };

  if (isApp) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-8 pt-2">
        {/* Emerald Admin Banner + 4 KPI Tiles */}
        <div className="rounded-3xl bg-[#0F965D] p-4 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <h1 className="text-base font-extrabold">Admin Dashboard</h1>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
              Live
            </span>
          </div>
          {stats && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[
                { label: 'Users', val: stats.totalUsers },
                { label: 'Listings', val: stats.activeListings },
                { label: 'Reports', val: stats.openReports },
                { label: 'Verifs', val: stats.pendingVerifications },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl bg-white p-2.5 text-center text-slate-900"
                >
                  <p className="text-[10px] font-bold text-slate-500">{kpi.label}</p>
                  <p className="mt-0.5 text-base font-extrabold text-slate-900">{kpi.val}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Filter Pills */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
          {[
            { key: 'reports', label: `Reports (${reports.length})` },
            { key: 'users', label: `Users (${users.length})` },
            { key: 'properties', label: `Listings (${properties.length})` },
            { key: 'verifications', label: `Verifs (${verifications.length})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                tab === t.key
                  ? 'bg-[#137AE5] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Moderation Content */}
        <div className="space-y-2.5">
          {tab === 'reports' &&
            reports.map((r) => (
              <div
                key={r._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-600">
                    {r.status} • {r.targetType}
                  </span>
                  <p className="mt-1 truncate text-sm font-extrabold text-slate-900 dark:text-white">
                    {r.reason}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    By {r.reporter?.fullName || 'Member'}
                  </p>
                </div>
                {r.status === 'open' && (
                  <button
                    type="button"
                    onClick={() => handleReportAction(r._id, 'resolved')}
                    className="shrink-0 rounded-full bg-[#137AE5] px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    Resolve
                  </button>
                )}
              </div>
            ))}

          {tab === 'users' &&
            users.slice(0, 20).map((u) => (
              <div
                key={u._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={
                      resolveMediaUrl(u.avatar) ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        u.fullName || 'U'
                      )}&background=137AE5&color=fff`
                    }
                    alt={u.fullName}
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                      {u.fullName}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {u.city || 'India'} • {u.verificationStatus}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleUserModeration(u._id, {
                      verificationStatus:
                        u.verificationStatus === 'verified' ? 'unverified' : 'verified',
                    })
                  }
                  className="shrink-0 rounded-full bg-[#EBF4FE] px-3 py-1 text-[11px] font-bold text-[#137AE5]"
                >
                  {u.verificationStatus === 'verified' ? 'Verified' : 'Verify'}
                </button>
              </div>
            ))}

          {tab === 'properties' &&
            properties.slice(0, 20).map((p) => (
              <div
                key={p._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                    {p.title}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {p.city} • {formatINR(p.monthlyRent)} • {p.status}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handlePropertyModeration(p._id, {
                      status: p.status === 'removed' ? 'available' : 'removed',
                    })
                  }
                  className="shrink-0 rounded-full border border-slate-200 px-3 py-1 text-xs font-bold text-slate-700"
                >
                  {p.status === 'removed' ? 'Restore' : 'Remove'}
                </button>
              </div>
            ))}

          {tab === 'verifications' &&
            verifications.map((v) => (
              <div
                key={v._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                    {v.user?.fullName || 'Member'}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {v.note || v.studentIdNumber || v.status}
                  </p>
                </div>
                {v.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleVerificationReview(v._id, 'approved')}
                    className="shrink-0 rounded-full bg-[#137AE5] px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    Approve
                  </button>
                )}
              </div>
            ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
            <ShieldAlert className="h-4 w-4" /> Trust & Safety Console
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            Admin Moderation Dashboard
          </h1>
        </div>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            { label: 'Total Users', val: stats.totalUsers },
            { label: 'Verified Users', val: stats.verifiedUsers },
            { label: 'Pending Verifications', val: stats.pendingVerifications },
            { label: 'Active Listings', val: stats.activeListings },
            { label: 'Open Reports', val: stats.openReports },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-semibold text-slate-500">{c.label}</p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
                {c.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          onClick={() => setTab('reports')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'reports' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <ShieldAlert className="h-4 w-4" /> Reports ({reports.length})
        </button>
        <button
          onClick={() => setTab('users')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'users' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <Users className="h-4 w-4" /> Users & Verification ({users.length})
        </button>
        <button
          onClick={() => setTab('properties')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'properties' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <Building2 className="h-4 w-4" /> Listings ({properties.length})
        </button>
        <button
          onClick={() => setTab('societies')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'societies' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" /> Societies ({societies.length})
        </button>
        <button
          onClick={() => setTab('verifications')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'verifications' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <FileCheck className="h-4 w-4" /> Verifications ({verifications.length})
        </button>
        <button
          onClick={() => setTab('logs')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'logs' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <ClipboardList className="h-4 w-4" /> Audit Logs ({logs.length})
        </button>
        <button
          onClick={() => setTab('analytics')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'analytics' ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-900'
          }`}
        >
          <BarChart3 className="h-4 w-4" /> Analytics
        </button>
      </div>

      {/* Reports Tab */}
      {tab === 'reports' && (
        <div className="mt-6 space-y-4">
          {reports.map((r) => (
            <div
              key={r._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      r.status === 'open'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {r.status}
                  </span>
                  <span className="text-xs font-semibold uppercase text-slate-400">
                    {r.targetType} report
                  </span>
                </div>
                <p className="mt-1.5 text-base font-bold">{r.reason}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Target:{' '}
                  <strong>
                    {r.targetType === 'user'
                      ? r.targetUser?.fullName
                      : r.targetProperty?.title}
                  </strong>{' '}
                  • Reported by {r.reporter?.fullName}
                </p>
                {r.details && <p className="mt-1 text-xs text-slate-500">{r.details}</p>}
              </div>

              <div className="flex flex-wrap gap-2">
                {r.status === 'open' && (
                  <>
                    <button
                      onClick={() => handleReportAction(r._id, 'dismissed')}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={() =>
                        handleReportAction(
                          r._id,
                          'resolved',
                          r.targetType === 'user' ? 'suspend_user' : 'remove_property'
                        )
                      }
                      className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {r.targetType === 'user' ? 'Suspend User' : 'Remove Listing'}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">City & Org</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <p className="font-bold">{u.fullName}</p>
                      {u.isSuspicious && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          Suspicious
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {u.email || u.phone}
                      {u.studentIdNumber ? ` • ID: ${u.studentIdNumber}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{u.city}</p>
                    <p className="text-xs text-slate-500">{u.organization}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize dark:bg-slate-800">
                      {u.verificationStatus}
                    </span>
                    {u.verificationNote && (
                      <p className="mt-1 max-w-[200px] truncate text-[11px] text-slate-500">
                        {u.verificationNote}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                        u.accountStatus === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {u.accountStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {u.verificationStatus !== 'verified' ? (
                        <button
                          onClick={() =>
                            handleUserModeration(u._id, { verificationStatus: 'verified' })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          <UserCheck className="h-3.5 w-3.5" /> Verify
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            handleUserModeration(u._id, { verificationStatus: 'unverified' })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Unverify
                        </button>
                      )}
                      {u.accountStatus === 'active' ? (
                        <button
                          onClick={() => handleUserModeration(u._id, { accountStatus: 'suspended' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          <Ban className="h-3.5 w-3.5" /> Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUserModeration(u._id, { accountStatus: 'active' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Activate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Properties Tab */}
      {tab === 'properties' && (
        <div className="mt-6 space-y-3">
          {properties.map((p) => (
            <div
              key={p._id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="text-sm font-bold">{p.title}</p>
                <p className="text-xs text-slate-500">
                  {p.locality}, {p.city} • {formatINR(p.monthlyRent)}/mo • Owner:{' '}
                  {p.owner?.fullName} • Status: <strong className="uppercase">{p.status}</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status !== 'available' && (
                  <button
                    onClick={() =>
                      handlePropertyModeration(p._id, { status: 'available', isVerifiedProperty: true })
                    }
                    className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Approve &amp; Publish
                  </button>
                )}
                {p.status !== 'rejected' && p.status !== 'removed' && (
                  <button
                    onClick={() =>
                      handlePropertyModeration(p._id, {
                        status: 'rejected',
                        moderationNote: 'Listing needs accurate society/room proof.',
                      })
                    }
                    className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
                  >
                    Reject
                  </button>
                )}
                {p.status !== 'removed' && (
                  <button
                    onClick={() => handlePropertyModeration(p._id, { status: 'removed' })}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Societies Tab with Coordinate Editor */}
      {tab === 'societies' && (
        <div className="mt-6 space-y-3">
          {societies.map((soc) => {
            const draft = coordDrafts[soc._id] || {
              lat: soc.latitude ?? '',
              lng: soc.longitude ?? '',
              sector: soc.sector || soc.locality || '',
            };
            return (
              <div
                key={soc._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <p className="text-sm font-bold">{soc.societyName}</p>
                  <p className="text-xs text-slate-500">
                    {[soc.sector || soc.locality, soc.city, soc.state].filter(Boolean).join(', ')} •
                    Status: <strong className="uppercase">{soc.verificationStatus}</strong>
                    {soc.submittedBy?.fullName ? ` • Submitted by ${soc.submittedBy.fullName}` : ''}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <MapPin className="h-3.5 w-3.5 text-brand-600" />
                    <input
                      type="text"
                      value={draft.sector}
                      onChange={(e) =>
                        setCoordDrafts((prev) => ({
                          ...prev,
                          [soc._id]: { ...draft, sector: e.target.value },
                        }))
                      }
                      placeholder="Sector / Locality"
                      className="w-36 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                    <input
                      type="number"
                      step="any"
                      value={draft.lat}
                      onChange={(e) =>
                        setCoordDrafts((prev) => ({
                          ...prev,
                          [soc._id]: { ...draft, lat: e.target.value },
                        }))
                      }
                      placeholder="Latitude"
                      className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                    <input
                      type="number"
                      step="any"
                      value={draft.lng}
                      onChange={(e) =>
                        setCoordDrafts((prev) => ({
                          ...prev,
                          [soc._id]: { ...draft, lng: e.target.value },
                        }))
                      }
                      placeholder="Longitude"
                      className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleSocietyModeration(soc._id, {
                          latitude: draft.lat,
                          longitude: draft.lng,
                          sector: draft.sector,
                        })
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                    >
                      Save Coords
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {soc.verificationStatus !== 'verified' && (
                    <button
                      onClick={() =>
                        handleSocietyModeration(soc._id, {
                          verificationStatus: 'verified',
                          ...(draft.lat !== '' && draft.lng !== ''
                            ? { latitude: draft.lat, longitude: draft.lng }
                            : {}),
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verify Society
                    </button>
                  )}
                  {soc.verificationStatus !== 'unverified' && (
                    <button
                      onClick={() => handleSocietyModeration(soc._id, 'unverified')}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Mark Unverified
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Verifications Tab */}
      {tab === 'verifications' && (
        <div className="mt-6 space-y-3">
          {verifications.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              No identity verification requests submitted yet.
            </p>
          ) : (
            verifications.map((reqItem) => (
              <div
                key={reqItem._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        reqItem.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : reqItem.status === 'rejected'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {reqItem.status}
                    </span>
                    <span className="text-xs font-semibold uppercase text-slate-400">
                      {reqItem.requestType?.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold">
                    {reqItem.user?.fullName || 'Unknown User'}{' '}
                    <span className="font-normal text-slate-500">
                      ({reqItem.user?.professionStatus} • {reqItem.user?.city})
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {reqItem.studentIdNumber ? `ID: ${reqItem.studentIdNumber} • ` : ''}
                    {reqItem.verificationNote || 'No extra note'}
                  </p>
                </div>
                <div className="flex gap-2">
                  {reqItem.status !== 'approved' && (
                    <button
                      onClick={() => handleVerificationReview(reqItem._id, 'approved')}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Approve
                    </button>
                  )}
                  {reqItem.status !== 'rejected' && (
                    <button
                      onClick={() => handleVerificationReview(reqItem._id, 'rejected')}
                      className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Audit Logs Tab */}
      {tab === 'logs' && (
        <div className="mt-6 space-y-2">
          {logs.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              No admin actions logged yet.
            </p>
          ) : (
            logs.map((entry) => (
              <div
                key={entry._id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 font-bold uppercase text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                    {entry.action}
                  </span>{' '}
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    [{entry.targetType}]
                  </span>{' '}
                  <span className="text-slate-600 dark:text-slate-300">{entry.details}</span>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {entry.admin?.fullName || 'Admin'} •{' '}
                  {new Date(entry.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Analytics Tab */}
      {tab === 'analytics' && stats && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Active Users (30d)', val: stats.activeUsers ?? 0 },
              { label: 'Students', val: stats.studentsCount ?? 0 },
              { label: 'Working Professionals', val: stats.workingProfessionalsCount ?? 0 },
              { label: 'Successful Transfers', val: stats.successfulTransfers ?? 0 },
              { label: 'Expired Listings', val: stats.expiredListings ?? 0 },
              { label: 'Reported Accounts', val: stats.reportedAccounts ?? 0 },
              { label: 'Suspicious Flagged', val: stats.suspiciousAccounts ?? 0 },
              { label: 'Accepted Connections', val: stats.totalConnections ?? 0 },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                <p className="mt-1.5 text-2xl font-extrabold text-brand-700 dark:text-brand-400">
                  {item.val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Society-Wise Demand (Active Roommate Seekers)
              </h2>
              <div className="mt-4 space-y-2">
                {(stats.societyDemand || []).length === 0 ? (
                  <p className="text-xs text-slate-400">No society demand data yet.</p>
                ) : (
                  stats.societyDemand.map((row) => (
                    <div
                      key={row._id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
                    >
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {row._id} <span className="font-normal text-slate-400">({row.city})</span>
                      </span>
                      <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-bold text-brand-700">
                        {row.demandCount} seekers
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Society-Wise Room Transfer Listings
              </h2>
              <div className="mt-4 space-y-2">
                {(stats.societyListings || []).length === 0 ? (
                  <p className="text-xs text-slate-400">No society listing data yet.</p>
                ) : (
                  stats.societyListings.map((row) => (
                    <div
                      key={row._id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
                    >
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {row._id} <span className="font-normal text-slate-400">({row.city})</span>
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        <strong>{row.activeListings}</strong> active •{' '}
                        <strong>{row.transferredCount}</strong> transferred ({row.totalListings} total)
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

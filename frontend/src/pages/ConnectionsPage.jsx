import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, X, MessageSquare, UserMinus, Users, Clock, BadgeCheck } from 'lucide-react';
import { useAppMode } from '../utils/appMode';
import { connectionApi, messageApi, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { CompatibilityRing } from '../components/common/CompatibilityRing';
import { VerificationBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';

export function ConnectionsPage() {
  const { refreshMe } = useAuth();
  const { socket } = useSocket();
  const toast = useToast();
  const navigate = useNavigate();
  const isApp = useAppMode();

  const [tab, setTab] = useState('incoming');
  const [data, setData] = useState({ accepted: [], incoming: [], outgoing: [] });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await connectionApi.list();
      setData(res.data);
      if (res.data.incoming.length === 0 && res.data.accepted.length > 0 && tab === 'incoming') {
        setTab('accepted');
      }
    } catch {
      toast.error('Failed to load connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onRefresh = () => load();
    socket.on('connection:received', onRefresh);
    socket.on('connection:accepted', onRefresh);
    socket.on('connection:updated', onRefresh);
    return () => {
      socket.off('connection:received', onRefresh);
      socket.off('connection:accepted', onRefresh);
      socket.off('connection:updated', onRefresh);
    };
  }, [socket]);

  const handleRespond = async (id, action, { openChat = false } = {}) => {
    try {
      const res = await connectionApi.respond(id, action);
      toast.success(res.data.message);
      await refreshMe();
      if (openChat && res.data.conversationId) {
        navigate(`/messages?c=${res.data.conversationId}`);
        return;
      }
      if (action === 'accept') {
        setTab('accepted');
      }
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleRemove = async (id) => {
    try {
      await connectionApi.remove(id);
      toast.success('Connection removed.');
      await refreshMe();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove connection.');
    }
  };

  const handleChat = async (otherId) => {
    try {
      const res = await messageApi.startConversation(otherId);
      navigate(`/messages?c=${res.data.conversation._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to start chat.');
    }
  };

  const activeList = data[tab] || [];

  if (isApp) {
    const showRequests = tab === 'incoming' || tab === 'outgoing';
    return (
      <div className="mx-auto max-w-2xl pb-6">
        {/* Underline Tabs: Requests | Your Connections */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setTab('incoming')}
            className={`border-b-2 py-3 text-sm font-bold transition ${
              showRequests ? 'border-[#137AE5] text-[#137AE5]' : 'border-transparent text-slate-500'
            }`}
          >
            Requests ({data.incoming.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('accepted')}
            className={`border-b-2 py-3 text-sm font-bold transition ${
              tab === 'accepted'
                ? 'border-[#137AE5] text-[#137AE5]'
                : 'border-transparent text-slate-500'
            }`}
          >
            Your Connections ({data.accepted.length})
          </button>
        </div>

        <div className="space-y-2.5 px-4 pt-4">
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ) : (tab === 'incoming' ? data.incoming : data.accepted).length === 0 ? (
            <EmptyState
              icon={Users}
              title={tab === 'incoming' ? 'No pending requests' : 'No connections yet'}
              action={
                <Link
                  to="/roommates"
                  className="rounded-full bg-[#137AE5] px-5 py-2 text-xs font-bold text-white"
                >
                  Find Roommates
                </Link>
              }
            />
          ) : (
            (tab === 'incoming' ? data.incoming : data.accepted).map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <Link
                  to={`/roommates/${item.user._id}`}
                  className="flex min-w-0 items-center gap-3"
                >
                  <img
                    src={
                      resolveMediaUrl(item.user.avatar) ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        item.user.fullName
                      )}&background=0D9458&color=fff`
                    }
                    alt={item.user.fullName}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        item.user.fullName || 'U'
                      )}&background=0D9458&color=fff`;
                    }}
                    className="h-11 w-11 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                      {item.user.fullName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {tab === 'incoming' ? 'Wants to connect' : item.user.city || 'Connected'}
                    </p>
                  </div>
                </Link>

                {tab === 'incoming' ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleRespond(item._id, 'accept')}
                      className="rounded-full bg-[#137AE5] px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespond(item._id, 'reject')}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-2">
                    <BadgeCheck className="h-4.5 w-4.5 text-[#13A161]" />
                    <button
                      type="button"
                      onClick={() => handleChat(item.user._id)}
                      className="rounded-full bg-[#EBF4FE] px-3.5 py-1.5 text-xs font-bold text-[#137AE5]"
                    >
                      Chat
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">My Connections</h1>
      <p className="mt-1 text-sm text-slate-500">
        Accept flatmate requests to unlock real-time in-app messaging.
      </p>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { key: 'incoming', label: `Incoming Requests (${data.incoming.length})` },
          { key: 'accepted', label: `Connected (${data.accepted.length})` },
          { key: 'outgoing', label: `Sent (${data.outgoing.length})` },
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

      {/* List */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        ) : activeList.length === 0 ? (
          <EmptyState
            icon={Users}
            title={`No ${tab} connections yet`}
            description="Browse compatible flatmates and send an intro request to get started."
            action={
              <Link
                to="/flatmates"
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Find Flatmates
              </Link>
            }
          />
        ) : (
          activeList.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start gap-4">
                <Link to={`/flatmates/${item.user._id}`}>
                  <img
                    src={
                      resolveMediaUrl(item.user.avatar) ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(item.user.fullName)}&background=f43f5e&color=fff`
                    }
                    alt={item.user.fullName}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                </Link>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/flatmates/${item.user._id}`}
                      className="text-base font-bold text-slate-900 hover:text-brand-600 dark:text-white"
                    >
                      {item.user.fullName}
                    </Link>
                    <VerificationBadge status={item.user.verificationStatus} size="xs" />
                  </div>
                  <p className="text-xs text-slate-500">
                    {item.user.professionStatus} • {item.user.city}
                  </p>
                  {item.introMessage && (
                    <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      &ldquo;{item.introMessage}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {item.compatibility && (
                  <CompatibilityRing score={item.compatibility.score} size={44} />
                )}

                {tab === 'incoming' && (
                  <>
                    <button
                      onClick={() => handleRespond(item._id, 'accept', { openChat: true })}
                      className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> Accept &amp; Chat
                    </button>
                    <button
                      onClick={() => handleRespond(item._id, 'accept')}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-4 w-4" /> Accept
                    </button>
                    <button
                      onClick={() => handleRespond(item._id, 'reject')}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                    >
                      <X className="h-4 w-4" /> Decline
                    </button>
                  </>
                )}

                {tab === 'accepted' && (
                  <>
                    <button
                      onClick={() => handleChat(item.user._id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      <MessageSquare className="h-4 w-4" /> Chat
                    </button>
                    <button
                      onClick={() => handleRemove(item._id)}
                      className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:text-rose-600 dark:border-slate-700"
                      title="Remove connection"
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  </>
                )}

                {tab === 'outgoing' && (
                  <button
                    onClick={() => handleRemove(item._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    <Clock className="h-3.5 w-3.5" /> Withdraw
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

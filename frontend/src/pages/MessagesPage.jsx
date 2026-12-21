import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Send,
  Building2,
  ShieldAlert,
  Ban,
  MessageSquare,
  MapPin,
  Paperclip,
  UserCheck,
  ArrowLeft,
  Plus,
  MoreVertical,
  Search,
  X,
  ChevronRight,
  Check,
} from 'lucide-react';
import {
  messageApi,
  propertyApi,
  userApi,
  connectionApi,
  resolveMediaUrl,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../data/indianCities';
import { Modal } from '../components/common/Modal';
import { ReportModal } from '../components/common/ReportModal';
import { useAppMode } from '../utils/appMode';

export function MessagesPage() {
  const { user, refreshMe } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const isApp = useAppMode();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [chatSearch, setChatSearch] = useState('');
  const [appTab, setAppTab] = useState('messages'); // 'messages' | 'requests'
  const [requestsData, setRequestsData] = useState({ incoming: [], accepted: [], outgoing: [] });
  const [appActionsOpen, setAppActionsOpen] = useState(false);
  const [appMenuOpen, setAppMenuOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareDetailsOpen, setShareDetailsOpen] = useState(false);
  const [detailsForm, setDetailsForm] = useState({
    fullName: user?.fullName || '',
    age: user?.age || 22,
    gender: user?.gender && user.gender !== 'Prefer not to say' ? user.gender : 'Male',
    professionStatus: user?.professionStatus || 'Student',
    organization: user?.college || user?.company || user?.organization || '',
    city: user?.city || 'Delhi NCR',
    societyName: user?.societyName || '',
    budgetMax: user?.budgetMax || 15000,
    moveInTimeline: user?.moveInTimeline || 'Immediately',
    foodPreference: user?.foodPreference || 'Vegetarian',
    sleepSchedule: user?.sleepSchedule || 'Flexible',
    note: '',
  });
  const [sendingDetails, setSendingDetails] = useState(false);
  const [shareableFlats, setShareableFlats] = useState([]);
  const [reportOpen, setReportOpen] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const loadConversations = async () => {
    try {
      const { data } = await messageApi.getConversations();
      const list = data.conversations || [];
      setConversations(list);

      const paramConvId = searchParams.get('c');
      if (paramConvId) {
        const match = list.find((c) => c._id === paramConvId);
        if (match) setActiveConv(match);
      } else if (!isApp && !activeConv && list.length > 0) {
        setActiveConv(list[0]);
      }
    } catch {
      // handled silently
    }
  };

  const loadRequests = async () => {
    try {
      const { data } = await connectionApi.list();
      setRequestsData({
        incoming: data.incoming || [],
        accepted: data.accepted || [],
        outgoing: data.outgoing || [],
      });
    } catch {
      // handled silently
    }
  };

  useEffect(() => {
    loadConversations();
    if (isApp) loadRequests();
  }, [searchParams.get('c'), isApp]);

  useEffect(() => {
    if (!activeConv) return;
    messageApi
      .getMessages(activeConv._id)
      .then((res) => {
        setMessages(res.data.messages || []);
        refreshMe();
        setConversations((prev) =>
          prev.map((c) => (c._id === activeConv._id ? { ...c, unreadCount: 0 } : c))
        );
      })
      .catch(() => {});

    if (socket) {
      socket.emit('conversation:join', activeConv._id);
      return () => socket.emit('conversation:leave', activeConv._id);
    }
  }, [activeConv?._id, socket]);

  useEffect(() => {
    if (!socket) return;

    const onNewMessage = ({ conversationId, message }) => {
      if (activeConv?._id === conversationId) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
      } else {
        loadConversations();
      }
    };

    const onTypingStart = ({ conversationId, userId }) => {
      if (activeConv?._id === conversationId && userId !== user?._id) {
        setTypingUser(true);
      }
    };

    const onTypingStop = ({ conversationId, userId }) => {
      if (activeConv?._id === conversationId && userId !== user?._id) {
        setTypingUser(false);
      }
    };

    const onRefreshConvs = () => {
      loadConversations();
    };

    socket.on('message:new', onNewMessage);
    socket.on('typing:start', onTypingStart);
    socket.on('typing:stop', onTypingStop);
    socket.on('conversation:updated', onRefreshConvs);
    socket.on('connection:accepted', onRefreshConvs);

    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('typing:start', onTypingStart);
      socket.off('typing:stop', onTypingStop);
      socket.off('conversation:updated', onRefreshConvs);
      socket.off('connection:accepted', onRefreshConvs);
    };
  }, [socket, activeConv?._id, user?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typingUser]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeConv) return;
    const body = text.trim();
    setText('');
    if (socket) {
      socket.emit('typing:stop', { conversationId: activeConv._id });
    }
    try {
      const { data } = await messageApi.sendMessage(activeConv._id, {
        type: 'text',
        text: body,
      });
      setMessages((prev) => {
        if (prev.some((m) => m._id === data.message._id)) return prev;
        return [...prev, data.message];
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message.');
    }
  };

  const handleTyping = (val) => {
    setText(val);
    if (!socket || !activeConv) return;
    socket.emit('typing:start', { conversationId: activeConv._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing:stop', { conversationId: activeConv._id });
    }, 1200);
  };

  const openShareModal = async () => {
    setShareOpen(true);
    try {
      const [mine, all] = await Promise.all([propertyApi.mine(), propertyApi.list({ limit: 8 })]);
      const combined = [...(mine.data.properties || []), ...(all.data.properties || [])];
      const unique = Array.from(new Map(combined.map((p) => [p._id, p])).values());
      setShareableFlats(unique);
    } catch {
      setShareableFlats([]);
    }
  };

  const openShareDetailsModal = () => {
    setDetailsForm({
      fullName: user?.fullName || '',
      age: user?.age || 22,
      gender: user?.gender && user.gender !== 'Prefer not to say' ? user.gender : 'Male',
      professionStatus: user?.professionStatus || 'Student',
      organization: user?.college || user?.company || user?.organization || '',
      city: user?.city || activeConv?.otherUser?.city || 'Delhi NCR',
      societyName: user?.societyName || activeConv?.otherUser?.societyName || '',
      budgetMax: user?.budgetMax || 15000,
      moveInTimeline: user?.moveInTimeline || 'Immediately',
      foodPreference: user?.foodPreference || 'Vegetarian',
      sleepSchedule: user?.sleepSchedule || 'Flexible',
      note: '',
    });
    setShareDetailsOpen(true);
  };

  const handleSendDetailsCard = async (e) => {
    e.preventDefault();
    if (!activeConv) return;
    setSendingDetails(true);
    try {
      const summaryLines = [
        `📋 My Roommate Details`,
        `• Name: ${detailsForm.fullName}${detailsForm.age ? `, ${detailsForm.age} yrs` : ''} (${detailsForm.gender})`,
        `• Role: ${detailsForm.professionStatus}${detailsForm.organization ? ` at ${detailsForm.organization}` : ''}`,
        `• Target Area: ${[detailsForm.societyName, detailsForm.city].filter(Boolean).join(', ')}`,
        `• Max Budget: ₹${Number(detailsForm.budgetMax || 0).toLocaleString('en-IN')}/mo • Move-in: ${detailsForm.moveInTimeline}`,
        `• Habits: ${detailsForm.foodPreference} • ${detailsForm.sleepSchedule}`,
        detailsForm.note?.trim() ? `• Note: ${detailsForm.note.trim()}` : '',
      ].filter(Boolean);

      const { data } = await messageApi.sendMessage(activeConv._id, {
        type: 'text',
        text: summaryLines.join('\n'),
      });
      setMessages((prev) => {
        if (prev.some((m) => m._id === data.message._id)) return prev;
        return [...prev, data.message];
      });
      setShareDetailsOpen(false);
      toast.success('Your roommate details were shared in chat!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not share details in chat.');
    } finally {
      setSendingDetails(false);
    }
  };

  const sharePropertyInChat = async (propertyId) => {
    if (!activeConv) return;
    try {
      const { data } = await messageApi.sendMessage(activeConv._id, {
        type: 'property_share',
        sharedPropertyId: propertyId,
        text: 'Shared a flat listing with you',
      });
      setMessages((prev) => {
        if (prev.some((m) => m._id === data.message._id)) return prev;
        return [...prev, data.message];
      });
      setShareOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to share property.');
    }
  };

  const handleBlock = async () => {
    if (!activeConv?.otherUser) return;
    if (!window.confirm(`Block ${activeConv.otherUser.fullName}?`)) return;
    try {
      await userApi.blockUser(activeConv.otherUser._id);
      toast.success('User blocked.');
      setActiveConv(null);
      loadConversations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to block user.');
    }
  };

  const filteredConversations = chatSearch.trim()
    ? conversations.filter((c) =>
        (c.otherUser?.fullName || '').toLowerCase().includes(chatSearch.trim().toLowerCase())
      )
    : conversations;

  const closeAppThread = () => {
    setActiveConv(null);
    setAppActionsOpen(false);
    setAppMenuOpen(false);
    if (searchParams.get('c')) setSearchParams({});
  };

  const formatRelativeShort = (dateValue) => {
    if (!dateValue) return '';
    const diffMins = Math.max(1, Math.floor((Date.now() - new Date(dateValue).getTime()) / 60000));
    if (diffMins < 60) return `${diffMins}m`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h`;
    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays}d`;
  };

  const handleRequestAction = async (connId, action) => {
    try {
      const res = await connectionApi.respond(connId, action);
      toast.success(res.data?.message || (action === 'accept' ? 'Accepted!' : 'Ignored'));
      await Promise.all([refreshMe(), loadRequests(), loadConversations()]);
      if (action === 'accept' && res.data?.conversationId) {
        setAppTab('messages');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    }
  };

  if (isApp) {
    const requestCount = requestsData.incoming.length;

    return (
      <div className="mx-auto max-w-2xl">
        {/* Screen 4: Chat List + Requests Tabs */}
        {!activeConv ? (
          <div>
            {/* 2 Underline Tabs: Messages | Requests */}
            <div className="grid grid-cols-2 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setAppTab('messages')}
                className={`border-b-2 py-3 text-sm font-bold transition ${
                  appTab === 'messages'
                    ? 'border-[#137AE5] text-[#137AE5] dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400'
                }`}
              >
                Messages
              </button>
              <button
                type="button"
                onClick={() => setAppTab('requests')}
                className={`flex items-center justify-center gap-1.5 border-b-2 py-3 text-sm font-bold transition ${
                  appTab === 'requests'
                    ? 'border-[#137AE5] text-[#137AE5] dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400'
                }`}
              >
                <span>Requests</span>
                {requestCount > 0 && (
                  <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-extrabold text-white">
                    {requestCount}
                  </span>
                )}
              </button>
            </div>

            {appTab === 'messages' ? (
              <div className="px-4 pt-3">
                {filteredConversations.length === 0 ? (
                  <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <MessageSquare className="h-9 w-9 text-slate-300" />
                    <p className="mt-2.5 text-sm font-extrabold text-slate-800 dark:text-white">
                      No messages yet
                    </p>
                    <Link
                      to="/roommates"
                      className="mt-4 rounded-full bg-[#137AE5] px-5 py-2 text-xs font-bold text-white"
                    >
                      Find Roommates
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                    {filteredConversations.map((conv) => {
                      const isOnline = onlineUsers.includes(conv.otherUser?._id);
                      const timeText = formatRelativeShort(
                        conv.lastMessage?.createdAt || conv.updatedAt
                      );
                      return (
                        <button
                          key={conv._id}
                          type="button"
                          onClick={() => setActiveConv(conv)}
                          className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition active:bg-slate-50 dark:active:bg-slate-800/60"
                        >
                          <div className="relative shrink-0">
                            <img
                              src={
                                resolveMediaUrl(conv.otherUser?.avatar) ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  conv.otherUser?.fullName || 'U'
                                )}&background=137AE5&color=fff`
                              }
                              alt={conv.otherUser?.fullName}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  conv.otherUser?.fullName || 'U'
                                )}&background=137AE5&color=fff`;
                              }}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                            {isOnline && (
                              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#13A161] dark:border-slate-900" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                              {conv.otherUser?.fullName}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                              {conv.lastMessage?.text || 'Start chatting...'}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <div className="flex flex-col items-end gap-1">
                              {timeText && (
                                <span className="text-[11px] font-medium text-slate-400">
                                  {timeText}
                                </span>
                              )}
                              {conv.unreadCount > 0 && (
                                <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#137AE5] px-1 text-[10px] font-extrabold text-white">
                                  {conv.unreadCount}
                                </span>
                              )}
                            </div>
                            <ChevronRight className="h-4 w-4 text-slate-300" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              /* Requests Tab */
              <div className="space-y-2.5 px-4 pt-3">
                {requestsData.incoming.length === 0 ? (
                  <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">
                      No pending requests
                    </p>
                    <Link
                      to="/connections"
                      className="mt-3 inline-block text-xs font-bold text-[#137AE5]"
                    >
                      View all connections →
                    </Link>
                  </div>
                ) : (
                  requestsData.incoming.map((conn) => {
                    const person = conn.user || conn.requester || conn.otherUser;
                    return (
                      <div
                        key={conn._id}
                        className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="flex items-center gap-3">
                          <Link to={`/roommates/${person?._id}`} className="shrink-0">
                            <img
                              src={
                                resolveMediaUrl(person?.avatar) ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  person?.fullName || 'U'
                                )}&background=137AE5&color=fff`
                              }
                              alt={person?.fullName}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link
                              to={`/roommates/${person?._id}`}
                              className="block truncate text-sm font-extrabold text-slate-900 dark:text-white"
                            >
                              {person?.fullName}
                            </Link>
                            <p className="truncate text-xs text-slate-500">
                              {person?.course || person?.city || 'Member'}
                            </p>
                            <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                              Wants to be your roommate
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleRequestAction(conn._id, 'accept')}
                            className="rounded-full bg-[#13A161] py-2 text-xs font-bold text-white shadow-sm"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRequestAction(conn._id, 'reject')}
                            className="rounded-full bg-slate-100 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        ) : (
          /* Simple Full-Screen Mobile Chat Thread */
          <div className="fixed inset-0 z-50 flex flex-col bg-slate-50 pt-[env(safe-area-inset-top)] dark:bg-slate-950">
            {/* Chat Thread Header */}
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-2 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex min-w-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={closeAppThread}
                  className="rounded-xl p-2 text-slate-700 active:bg-slate-100 dark:text-slate-200"
                  aria-label="Back to chats"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <Link
                  to={`/roommates/${activeConv.otherUser?._id}`}
                  className="flex min-w-0 items-center gap-2.5"
                >
                  <img
                    src={
                      resolveMediaUrl(activeConv.otherUser?.avatar) ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        activeConv.otherUser?.fullName || 'U'
                      )}&background=137AE5&color=fff`
                    }
                    alt={activeConv.otherUser?.fullName}
                    className="h-9 w-9 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                      {activeConv.otherUser?.fullName}
                    </p>
                    <p className="truncate text-[11px] font-medium text-[#13A161]">
                      {typingUser
                        ? 'typing...'
                        : onlineUsers.includes(activeConv.otherUser?._id)
                        ? 'Online'
                        : activeConv.otherUser?.city || 'ROOMIXA'}
                    </p>
                  </div>
                </Link>
              </div>

              <div className="relative flex items-center gap-1">
                <button
                  type="button"
                  onClick={openShareDetailsModal}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EBF4FE] px-2.5 py-1.5 text-[11px] font-bold text-[#137AE5] dark:bg-blue-950/60 dark:text-blue-300"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Details
                </button>
                <button
                  type="button"
                  onClick={() => setAppMenuOpen((v) => !v)}
                  className="rounded-xl p-2 text-slate-600 dark:text-slate-300"
                  aria-label="Chat options"
                >
                  <MoreVertical className="h-4.5 w-4.5" />
                </button>

                {appMenuOpen && (
                  <div className="animate-fade-up absolute right-2 top-11 z-10 w-44 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => {
                        setAppMenuOpen(false);
                        setReportOpen(true);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-500" /> Report User
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAppMenuOpen(false);
                        handleBlock();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Ban className="h-3.5 w-3.5" /> Block User
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
              {messages.length === 0 && (
                <div className="mt-10 text-center text-xs text-slate-400">
                  Say hello to {activeConv.otherUser?.fullName?.split(' ')[0] || 'start'}!
                </div>
              )}
              {messages.map((m) => {
                const isMine = m.sender === user?._id || m.sender?._id === user?._id;
                return (
                  <div
                    key={m._id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    {m.type === 'property_share' && m.sharedProperty ? (
                      <Link
                        to={`/flats/${m.sharedProperty._id}`}
                        className="max-w-[78%] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                      >
                        <img
                          src={
                            resolveMediaUrl(m.sharedProperty.images?.[0]?.url) ||
                            'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=500&q=80'
                          }
                          alt={m.sharedProperty.title}
                          className="h-28 w-full object-cover"
                        />
                        <div className="p-2.5">
                          <p className="text-[11px] font-bold text-[#137AE5]">
                            {formatINR(m.sharedProperty.monthlyRent)}/mo
                          </p>
                          <p className="line-clamp-1 text-xs font-bold text-slate-900 dark:text-white">
                            {m.sharedProperty.title}
                          </p>
                        </div>
                      </Link>
                    ) : (
                      <div
                        className={`max-w-[80%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm leading-snug ${
                          isMine
                            ? 'rounded-br-sm bg-[#137AE5] text-white'
                            : 'rounded-bl-sm border border-slate-200/80 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {m.text}
                      </div>
                    )}
                    <span className="mt-0.5 px-1 text-[10px] text-slate-400">
                      {new Date(m.createdAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Optional Quick Share Strip */}
            {appActionsOpen && (
              <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => {
                    setAppActionsOpen(false);
                    openShareDetailsModal();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Share My Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAppActionsOpen(false);
                    openShareModal();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Building2 className="h-3.5 w-3.5" /> Share Room
                </button>
              </div>
            )}

            {/* Simple WhatsApp-Style Composer */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setAppActionsOpen((v) => !v)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                aria-label="Share options"
              >
                {appActionsOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </button>
              <input
                value={text}
                onChange={(e) => handleTyping(e.target.value)}
                placeholder="Message..."
                className="flex-1 rounded-full border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm focus:border-[#137AE5] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#137AE5] text-white shadow-sm disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* Reuse existing Share Details / Property / Report modals */}
        <Modal
          open={shareDetailsOpen}
          onClose={() => setShareDetailsOpen(false)}
          title="Share Your Details"
          subtitle="Sent only in this chat"
        >
          <form onSubmit={handleSendDetailsCard} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                value={detailsForm.fullName}
                onChange={(e) => setDetailsForm((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="Your Name"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="number"
                min={1000}
                value={detailsForm.budgetMax}
                onChange={(e) => setDetailsForm((p) => ({ ...p, budgetMax: e.target.value }))}
                placeholder="Budget ₹"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                value={detailsForm.societyName}
                onChange={(e) => setDetailsForm((p) => ({ ...p, societyName: e.target.value }))}
                placeholder="Society / Area"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                value={detailsForm.organization}
                onChange={(e) => setDetailsForm((p) => ({ ...p, organization: e.target.value }))}
                placeholder="College / Company"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <textarea
              rows={2}
              value={detailsForm.note}
              onChange={(e) => setDetailsForm((p) => ({ ...p, note: e.target.value }))}
              placeholder="Short note..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              disabled={sendingDetails}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white"
            >
              <Send className="h-4 w-4" />
              {sendingDetails ? 'Sending...' : 'Send in Chat'}
            </button>
          </form>
        </Modal>

        <Modal
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          title="Share a Room"
        >
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {shareableFlats.map((p) => (
              <button
                key={p._id}
                onClick={() => sharePropertyInChat(p._id)}
                className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-2.5 text-left dark:border-slate-700"
              >
                <Building2 className="h-5 w-5 shrink-0 text-brand-500" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{p.title}</p>
                  <p className="text-xs text-slate-500">
                    {p.locality}, {p.city} • {formatINR(p.monthlyRent)}/mo
                  </p>
                </div>
              </button>
            ))}
          </div>
        </Modal>

        {activeConv?.otherUser && (
          <ReportModal
            open={reportOpen}
            onClose={() => setReportOpen(false)}
            targetType="user"
            targetId={activeConv.otherUser._id}
            targetLabel={activeConv.otherUser.fullName}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid h-[calc(100vh-8.5rem)] min-h-[540px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        {/* Conversations Sidebar */}
        <aside className="flex flex-col border-b border-slate-200 md:col-span-4 md:border-b-0 md:border-r dark:border-slate-800">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h1 className="text-lg font-extrabold">Messages</h1>
            <p className="text-xs text-slate-500">Real-time chat with connections & owners</p>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                <MessageSquare className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                No conversations yet. Connect with a flatmate or message a property owner!
              </div>
            ) : (
              conversations.map((conv) => {
                const isSelected = activeConv?._id === conv._id;
                const isOnline = onlineUsers.includes(conv.otherUser?._id);
                return (
                  <button
                    key={conv._id}
                    onClick={() => setActiveConv(conv)}
                    className={`flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3.5 text-left transition dark:border-slate-800/70 ${
                      isSelected
                        ? 'bg-brand-50/70 dark:bg-brand-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={
                          resolveMediaUrl(conv.otherUser?.avatar) ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.otherUser?.fullName || 'U')}&background=f43f5e&color=fff`
                        }
                        alt={conv.otherUser?.fullName}
                        className="h-11 w-11 rounded-2xl object-cover"
                      />
                      {isOnline && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {conv.otherUser?.fullName}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {conv.lastMessage?.text || 'Start a conversation...'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active Chat Pane */}
        <section className="flex flex-col md:col-span-8">
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                <Link
                  to={`/flatmates/${activeConv.otherUser?._id}`}
                  className="flex items-center gap-3"
                >
                  <img
                    src={
                      resolveMediaUrl(activeConv.otherUser?.avatar) ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(activeConv.otherUser?.fullName || 'U')}&background=f43f5e&color=fff`
                    }
                    alt={activeConv.otherUser?.fullName}
                    className="h-10 w-10 rounded-xl object-cover"
                  />
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {activeConv.otherUser?.fullName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {onlineUsers.includes(activeConv.otherUser?._id)
                        ? 'Online now'
                        : activeConv.otherUser?.city}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setReportOpen(true)}
                    className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                    title="Report user"
                  >
                    <ShieldAlert className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleBlock}
                    className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                    title="Block user"
                  >
                    <Ban className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-5 dark:bg-slate-950/40">
                {messages.map((m) => {
                  const isMine = m.sender === user?._id || m.sender?._id === user?._id;
                  return (
                    <div
                      key={m._id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      {m.type === 'property_share' && m.sharedProperty ? (
                        <Link
                          to={`/flats/${m.sharedProperty._id}`}
                          className={`max-w-xs overflow-hidden rounded-2xl border shadow-sm transition hover:shadow-md ${
                            isMine
                              ? 'border-brand-300 bg-white dark:border-brand-800 dark:bg-slate-900'
                              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                          }`}
                        >
                          <img
                            src={
                              resolveMediaUrl(m.sharedProperty.images?.[0]?.url) ||
                              'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=500&q=80'
                            }
                            alt={m.sharedProperty.title}
                            className="h-28 w-full object-cover"
                          />
                          <div className="p-3">
                            <p className="text-xs font-bold text-brand-600">
                              {formatINR(m.sharedProperty.monthlyRent)}/mo • {m.sharedProperty.propertyType}
                            </p>
                            <p className="line-clamp-1 text-sm font-bold text-slate-900 dark:text-white">
                              {m.sharedProperty.title}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="h-3 w-3" /> {m.sharedProperty.locality},{' '}
                              {m.sharedProperty.city}
                            </p>
                          </div>
                        </Link>
                      ) : (
                        <div
                          className={`max-w-md whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm ${
                            isMine
                              ? 'rounded-br-sm bg-brand-600 text-white'
                              : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {m.text}
                        </div>
                      )}
                      <span className="mt-1 text-[10px] text-slate-400">
                        {new Date(m.createdAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  );
                })}
                {typingUser && (
                  <p className="text-xs italic text-slate-400">
                    {activeConv.otherUser?.fullName?.split(' ')[0]} is typing...
                  </p>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Quick Share Details Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-100 bg-brand-50/70 px-4 py-2 text-xs dark:border-brand-900/40 dark:bg-brand-950/30">
                <span className="font-medium text-brand-800 dark:text-brand-200">
                  Roommate banna chahte hain? 1 click me apni details (budget, college/company, habits) share karein:
                </span>
                <button
                  type="button"
                  onClick={openShareDetailsModal}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 font-bold text-white shadow-sm hover:bg-brand-700"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Share My Details
                </button>
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={openShareModal}
                  className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                  title="Share property listing"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={openShareDetailsModal}
                  className="rounded-xl border border-brand-200 bg-brand-50 p-2.5 text-brand-700 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300"
                  title="Share my roommate details card"
                >
                  <UserCheck className="h-4 w-4" />
                </button>
                <input
                  value={text}
                  onChange={(e) => handleTyping(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  <Send className="h-4 w-4" /> Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="h-12 w-12 text-slate-300" />
              <p className="mt-3 text-base font-bold">Select a conversation</p>
              <p className="mt-1 text-sm text-slate-500">
                Or explore flatmates & shared flats to start chatting for free.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Share My Roommate Details Modal */}
      <Modal
        open={shareDetailsOpen}
        onClose={() => setShareDetailsOpen(false)}
        title="Share Your Roommate Details in Chat"
        subtitle="Ye details sirf is chat me send hongi — aapki public profile live nahi hogi."
      >
        <form onSubmit={handleSendDetailsCard} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              value={detailsForm.fullName}
              onChange={(e) => setDetailsForm((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="Your Name"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              min={18}
              max={75}
              value={detailsForm.age}
              onChange={(e) => setDetailsForm((p) => ({ ...p, age: e.target.value }))}
              placeholder="Age"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={detailsForm.gender}
              onChange={(e) => setDetailsForm((p) => ({ ...p, gender: e.target.value }))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-Binary">Non-Binary</option>
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={detailsForm.professionStatus}
              onChange={(e) => setDetailsForm((p) => ({ ...p, professionStatus: e.target.value }))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Student">Student</option>
              <option value="Working Professional">Working Professional</option>
              <option value="Freelancer">Freelancer</option>
            </select>
            <input
              value={detailsForm.organization}
              onChange={(e) => setDetailsForm((p) => ({ ...p, organization: e.target.value }))}
              placeholder="College / Company Name"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={detailsForm.city}
              onChange={(e) => setDetailsForm((p) => ({ ...p, city: e.target.value }))}
              placeholder="City"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              value={detailsForm.societyName}
              onChange={(e) => setDetailsForm((p) => ({ ...p, societyName: e.target.value }))}
              placeholder="Society / Area"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              min={1000}
              value={detailsForm.budgetMax}
              onChange={(e) => setDetailsForm((p) => ({ ...p, budgetMax: e.target.value }))}
              placeholder="Max Budget ₹"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={detailsForm.moveInTimeline}
              onChange={(e) => setDetailsForm((p) => ({ ...p, moveInTimeline: e.target.value }))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Immediately">Immediately</option>
              <option value="Within 2 weeks">Within 2 weeks</option>
              <option value="Next month">Next month</option>
              <option value="Flexible">Flexible</option>
            </select>
            <select
              value={detailsForm.foodPreference}
              onChange={(e) => setDetailsForm((p) => ({ ...p, foodPreference: e.target.value }))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
              <option value="Eggetarian">Eggetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Jain">Jain</option>
            </select>
            <select
              value={detailsForm.sleepSchedule}
              onChange={(e) => setDetailsForm((p) => ({ ...p, sleepSchedule: e.target.value }))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Early Bird">Early Bird</option>
              <option value="Night Owl">Night Owl</option>
              <option value="Flexible">Flexible</option>
            </select>
          </div>

          <textarea
            rows={2}
            value={detailsForm.note}
            onChange={(e) => setDetailsForm((p) => ({ ...p, note: e.target.value }))}
            placeholder="Intro message (e.g. Looking to shift this weekend, tidy & non-smoker)"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShareDetailsOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingDetails}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {sendingDetails ? 'Sending...' : 'Send Details in Chat'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Share Property Modal */}
      <Modal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Share a Property in Chat"
        subtitle="Pick a flat listing to attach as a rich preview card."
      >
        <div className="max-h-80 space-y-2.5 overflow-y-auto">
          {shareableFlats.map((p) => (
            <button
              key={p._id}
              onClick={() => sharePropertyInChat(p._id)}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-2.5 text-left hover:border-brand-400 dark:border-slate-700"
            >
              <Building2 className="h-5 w-5 shrink-0 text-brand-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{p.title}</p>
                <p className="text-xs text-slate-500">
                  {p.locality}, {p.city} • {formatINR(p.monthlyRent)}/mo
                </p>
              </div>
            </button>
          ))}
        </div>
      </Modal>

      {activeConv?.otherUser && (
        <ReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="user"
          targetId={activeConv.otherUser._id}
          targetLabel={activeConv.otherUser.fullName}
        />
      )}
    </div>
  );
}

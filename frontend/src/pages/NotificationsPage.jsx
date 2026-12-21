import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, MessageSquare, UserCheck, Building2, Bell, CheckCheck } from 'lucide-react';
import { alertApi } from '../services/api';
import { SkeletonCard } from '../components/common/SkeletonCard';

function formatRelativeShort(dateValue) {
  if (!dateValue) return '';
  const mins = Math.max(1, Math.floor((Date.now() - new Date(dateValue).getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function getNotifStyle(type = '') {
  if (type.includes('message') || type.includes('chat')) {
    return { Icon: MessageSquare, bg: 'bg-[#EBF4FE]', color: 'text-[#137AE5]' };
  }
  if (type.includes('connection')) {
    return { Icon: UserCheck, bg: 'bg-[#E8F8F0]', color: 'text-[#13A161]' };
  }
  if (type.includes('listing') || type.includes('property')) {
    return { Icon: Building2, bg: 'bg-[#E8F8F0]', color: 'text-[#13A161]' };
  }
  return { Icon: Home, bg: 'bg-[#EBF4FE]', color: 'text-[#137AE5]' };
}

export function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await alertApi.listNotifications();
      setNotifications(data.notifications || []);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await alertApi.markNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  };

  const handleOpenNotif = async (n) => {
    if (!n.isRead) {
      setNotifications((prev) =>
        prev.map((item) => (item._id === n._id ? { ...item, isRead: true } : item))
      );
      alertApi.markNotificationsRead(n._id).catch(() => {});
    }
    if (n.link) navigate(n.link);
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-6 pt-3">
      {unreadCount > 0 && (
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500">{unreadCount} unread</span>
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#137AE5]"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : notifications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <Bell className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-2.5 text-sm font-extrabold text-slate-800 dark:text-white">
            No notifications yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Match updates, chat alerts, and transfer updates appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => {
            const { Icon, bg, color } = getNotifStyle(n.type);
            return (
              <button
                key={n._id}
                type="button"
                onClick={() => handleOpenNotif(n)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left shadow-sm transition active:scale-[0.99] dark:border-slate-800 dark:bg-slate-900 ${
                  n.isRead
                    ? 'border-slate-100 bg-white'
                    : 'border-blue-100 bg-[#F4F8FE]'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg} ${color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                    {n.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {n.message}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-[11px] font-medium text-slate-400">
                    {formatRelativeShort(n.createdAt)}
                  </span>
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#137AE5]" />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

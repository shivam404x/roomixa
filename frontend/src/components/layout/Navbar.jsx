import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Users,
  ArrowRightLeft,
  ArrowLeft,
  MessageSquare,
  Bookmark,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  PlusCircle,
  ShieldAlert,
  Settings,
  UserCheck,
  LayoutDashboard,
  Download,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { alertApi, resolveMediaUrl } from '../../services/api';
import { DownloadAppModal } from '../common/DownloadAppModal';
import { useAppMode } from '../../utils/appMode';

const PRIMARY_NAV = [
  { to: '/roommates', label: 'Roommates', icon: Users },
  { to: '/room-transfer', label: 'Room Transfer', icon: ArrowRightLeft, highlight: true },
];

export function Navbar() {
  const { user, badges, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [appModalOpen, setAppModalOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isApp = useAppMode();

  const loadNotifications = () => {
    if (!user) return;
    alertApi
      .listNotifications()
      .then((res) => {
        setNotifications(res.data.notifications || []);
        setUnreadNotifs(res.data.unreadCount || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadNotifs(0);
      return;
    }
    loadNotifications();
    const onNew = () => loadNotifications();
    window.addEventListener('flatmate:notification', onNew);
    return () => window.removeEventListener('flatmate:notification', onNew);
  }, [user?._id]);

  const handleMarkAllRead = async () => {
    try {
      await alertApi.markNotificationsRead();
      setUnreadNotifs(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const [avatarFailed, setAvatarFailed] = useState(false);

  const getInitials = (fullName = '') => {
    const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'RM';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const appRootPaths = new Set([
    '/',
    '/roommates',
    '/messages',
    '/dashboard',
    '/login',
    '/signup',
  ]);

  const getAppScreenTitle = (pathname) => {
    if (pathname.startsWith('/roommates/')) return 'Roommate Profile';
    if (pathname.startsWith('/flats/')) return 'Room Details';
    if (pathname.startsWith('/societies')) return 'Societies';
    if (pathname.startsWith('/connections')) return 'Requests';
    if (pathname.startsWith('/saved')) return 'Saved';
    if (pathname.startsWith('/my-')) return 'My Room Transfers';
    if (pathname.startsWith('/nearby-transfers')) return 'Nearby Room Transfers';
    if (pathname.startsWith('/settings')) return 'Settings';
    if (pathname.startsWith('/roommates')) return 'Roommates';
    if (pathname.startsWith('/room-transfer')) return 'Room Transfer';
    if (pathname.startsWith('/messages')) return 'Chat';
    if (pathname.startsWith('/dashboard')) return 'Profile';
    if (pathname.startsWith('/login')) return 'Sign In';
    if (pathname.startsWith('/signup')) return 'Create Account';
    return 'ROOMIXA';
  };

  if (isApp) {
    const showBack = !appRootPaths.has(location.pathname);
    const hasCustomAvatar = Boolean(user?.avatar) && !avatarFailed;

    return (
      <header className="sticky top-0 z-40 bg-[#F7F9FA]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md dark:bg-slate-950/95">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-2 px-4">
          {showBack ? (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2.5 py-1 pr-2 text-slate-900 dark:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="text-lg font-extrabold tracking-tight">
                {getAppScreenTitle(location.pathname)}
              </span>
            </button>
          ) : (
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0D9458] text-white shadow-sm">
                <Home className="h-4.5 w-4.5" strokeWidth={2.4} />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {getAppScreenTitle(location.pathname)}
              </span>
            </Link>
          )}

          <div className="flex items-center gap-1">
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    if (!notifOpen) loadNotifications();
                  }}
                  className="relative rounded-full p-2 text-slate-700 hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-slate-800"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" strokeWidth={1.9} />
                  {unreadNotifs > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#F7F9FA]" />
                  )}
                </button>
                {notifOpen && (
                  <div className="animate-fade-up absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        Alerts ({unreadNotifs})
                      </span>
                      {unreadNotifs > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-[11px] font-bold text-[#0D9458]"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 space-y-1 overflow-y-auto py-1">
                      {notifications.length === 0 ? (
                        <p className="px-3 py-4 text-center text-xs text-slate-400">No alerts yet</p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n._id}
                            to={n.link || '/dashboard'}
                            onClick={() => setNotifOpen(false)}
                            className="block rounded-xl px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-full p-2 text-slate-700 hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" strokeWidth={1.9} />
              ) : (
                <Moon className="h-5 w-5" strokeWidth={1.9} />
              )}
            </button>

            {user ? (
              <Link
                to="/dashboard"
                className="ml-1 flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#0D9458] text-xs font-extrabold text-white shadow-sm"
                title={user.fullName}
              >
                {hasCustomAvatar ? (
                  <img
                    src={resolveMediaUrl(user.avatar)}
                    alt={user.fullName}
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{getInitials(user.fullName)}</span>
                )}
              </Link>
            ) : (
              <Link
                to="/login"
                className="ml-1 rounded-full bg-[#0D9458] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img
            src="/favicon.svg"
            alt="ROOMIXA logo"
            className="h-9 w-9 rounded-xl shadow-sm"
          />
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
              ROOM<span className="text-brand-600">IXA</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
              100% Free • Save Brokerage
            </span>
          </div>
        </Link>

        {/* Focused 2-Service Navigation */}
        <nav className="hidden items-center gap-1.5 md:flex">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : item.highlight
                      ? 'bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-950/50 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {user && (
            <>
              <NavLink
                to="/connections"
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <UserCheck className="h-4 w-4" />
                <span>Connections</span>
                {badges.pendingConnections > 0 && (
                  <span className="rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white ring-2 ring-white">
                    {badges.pendingConnections}
                  </span>
                )}
              </NavLink>

              <NavLink
                to="/messages"
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <MessageSquare className="h-4 w-4" />
                <span>Messages</span>
                {badges.unreadMessages > 0 && (
                  <span className="rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white ring-2 ring-white">
                    {badges.unreadMessages}
                  </span>
                )}
              </NavLink>
            </>
          )}
        </nav>

        {/* Right Utility Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setAppModalOpen(true)}
            className="hidden items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100 sm:inline-flex dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300"
            title="Download ROOMIXA Android App (APK)"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Get App (APK)</span>
          </button>

          <Link
            to="/saved"
            className="hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-brand-600 sm:inline-flex dark:border-slate-800 dark:text-slate-300"
            title="Saved Favourites"
          >
            <Bookmark className="h-4 w-4" />
          </Link>

          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen) loadNotifications();
                }}
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-brand-600 dark:border-slate-800 dark:text-slate-300"
                title="Alerts & Notifications"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  onMouseLeave={() => setNotifOpen(false)}
                  className="animate-fade-up absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Alerts ({unreadNotifs} unread)
                    </span>
                    {unreadNotifs > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-bold text-brand-600 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 space-y-1 overflow-y-auto py-1">
                    {notifications.length === 0 ? (
                      <p className="px-3 py-4 text-center text-xs text-slate-400">
                        No alerts yet. Save a search to get notified of new matches!
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n._id}
                          to={n.link || '/dashboard'}
                          onClick={() => {
                            setNotifOpen(false);
                            if (!n.isRead) {
                              setNotifications((prev) =>
                                prev.map((item) =>
                                  item._id === n._id ? { ...item, isRead: true } : item
                                )
                              );
                              setUnreadNotifs((c) => Math.max(0, c - 1));
                              alertApi.markNotificationsRead(n._id).catch(() => {});
                            }
                          }}
                          className={`block rounded-xl px-3 py-2 transition hover:bg-slate-50 dark:hover:bg-slate-800 ${
                            !n.isRead ? 'bg-brand-50/60 dark:bg-brand-950/30' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {n.title}
                            </p>
                            {(n.type === 'listing_approved' || n.type === 'listing_rejected') && (
                              <span
                                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                  n.type === 'listing_approved'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-rose-100 text-rose-700'
                                }`}
                              >
                                {n.type === 'listing_approved' ? 'Approved' : 'Action Needed'}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                            {n.message}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <>
              <Link
                to="/room-transfer?post=1"
                className="hidden items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700 sm:inline-flex"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Post Room Transfer
              </Link>

              <div className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-2.5 hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900"
                >
                  <img
                    src={
                      resolveMediaUrl(user.avatar) ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=059669&color=fff`
                    }
                    alt={user.fullName}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  <span className="hidden max-w-[90px] truncate text-xs font-semibold sm:block">
                    {user.fullName.split(' ')[0]}
                  </span>
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="animate-fade-up absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                      <p className="truncate text-sm font-bold">{user.fullName}</p>
                      <p className="truncate text-xs text-slate-500">{user.phone || user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        to="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <LayoutDashboard className="h-4 w-4 text-brand-600" /> Dashboard
                      </Link>
                      <Link
                        to={`/roommates/${user._id}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Users className="h-4 w-4 text-brand-600" /> My Student Profile
                      </Link>
                      <Link
                        to="/my-transfers"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <ArrowRightLeft className="h-4 w-4 text-brand-600" /> My Room Transfers
                      </Link>
                      <Link
                        to="/saved"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Bookmark className="h-4 w-4 text-brand-600" /> Saved Favourites
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Settings className="h-4 w-4 text-brand-600" /> Settings
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40"
                        >
                          <ShieldAlert className="h-4 w-4" /> Admin Moderation
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-slate-100 pt-1 dark:border-slate-800">
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                Login
              </Link>
              <Link
                to="/room-transfer"
                className="rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
              >
                Post Transfer Free
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-700 hover:bg-brand-50 dark:text-slate-200'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
            {user && (
              <>
                <NavLink
                  to="/connections"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  <UserCheck className="h-4 w-4" /> Connections
                </NavLink>
                <NavLink
                  to="/messages"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  <MessageSquare className="h-4 w-4" /> Messages
                </NavLink>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setAppModalOpen(true);
              }}
              className="mt-1 flex items-center gap-2.5 rounded-xl bg-brand-50 px-3 py-2.5 text-left text-sm font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
            >
              <Download className="h-4 w-4" /> Download App (APK)
            </button>
          </div>
        </div>
      )}

      <DownloadAppModal open={appModalOpen} onClose={() => setAppModalOpen(false)} />
    </header>
  );
}

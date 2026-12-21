import { NavLink, useLocation } from 'react-router-dom';
import { Home, Users, ArrowRightLeft, MessageSquare, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function MobileBottomNav() {
  const { user, badges } = useAuth();
  const location = useLocation();

  const items = [
    { to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
    { to: '/roommates', label: 'Roommates', icon: Users, match: (p) => p.startsWith('/roommates') },
    {
      to: '/room-transfer',
      label: 'Transfer',
      icon: ArrowRightLeft,
      match: (p) => p.startsWith('/room-transfer') || p.startsWith('/nearby-transfers'),
    },
    {
      to: '/messages',
      label: 'Chat',
      icon: MessageSquare,
      badge: badges?.unreadMessages || 0,
      match: (p) => p.startsWith('/messages'),
    },
    {
      to: user ? '/dashboard' : '/login',
      label: 'Profile',
      icon: User,
      match: (p) =>
        p.startsWith('/dashboard') ||
        p.startsWith('/settings') ||
        p.startsWith('/my-') ||
        p.startsWith('/edit-profile') ||
        p.startsWith('/verification') ||
        p.startsWith('/support') ||
        p.startsWith('/login'),
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.match(location.pathname);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition ${
                isActive
                  ? 'text-[#137AE5] dark:text-sky-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <div
                className={`relative flex flex-col items-center justify-center rounded-2xl px-3.5 py-1.5 transition ${
                  isActive ? 'bg-[#EBF4FE] dark:bg-sky-950/60' : ''
                }`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.3 : 1.9} />
                {item.badge > 0 && (
                  <span className="absolute right-2 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#137AE5] px-1 text-[9px] font-extrabold text-white ring-2 ring-white dark:ring-slate-950">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className="leading-none">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

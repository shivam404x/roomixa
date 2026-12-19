import { NavLink } from 'react-router-dom';
import { Home, Users, ArrowRightLeft, MessageSquare, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function MobileBottomNav() {
  const { user, badges } = useAuth();

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/roommates', label: 'Roommates', icon: Users },
    { to: '/room-transfer', label: 'Transfer', icon: ArrowRightLeft },
    {
      to: '/messages',
      label: 'Chat',
      icon: MessageSquare,
      badge: badges?.unreadMessages || 0,
    },
    {
      to: user ? '/dashboard' : '/login',
      label: user ? 'Profile' : 'Login',
      icon: User,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-bold transition ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`relative flex h-8 w-12 items-center justify-center rounded-2xl transition ${
                      isActive ? 'bg-brand-50 dark:bg-brand-950/70' : ''
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.4 : 2} />
                    {item.badge > 0 && (
                      <span className="absolute right-1.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-600 px-1 text-[9px] font-extrabold text-white ring-2 ring-white dark:ring-slate-950">
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    )}
                  </div>
                  <span className="leading-none">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

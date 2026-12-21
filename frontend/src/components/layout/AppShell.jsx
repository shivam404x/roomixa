import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { SplashOverlay } from '../common/SplashOverlay';
import { useAuth } from '../../context/AuthContext';
import { useAppMode } from '../../utils/appMode';

const AUTH_FULLSCREEN_PREFIXES = [
  '/welcome',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
];

export function AppShell({ children, hideFooter = false }) {
  const isApp = useAppMode();
  const { user, loading } = useAuth();
  const location = useLocation();

  const isAuthScreen = AUTH_FULLSCREEN_PREFIXES.some((p) =>
    location.pathname.startsWith(p)
  );
  const isFirstWelcomeRoot =
    isApp &&
    location.pathname === '/' &&
    !loading &&
    !user &&
    typeof window !== 'undefined' &&
    !window.sessionStorage.getItem('roomixa_welcome_skipped');

  const hideBottomBar = !isApp || isAuthScreen || isFirstWelcomeRoot;

  return (
    <div
      className={`flex min-h-screen flex-col text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${
        isApp ? 'bg-[#F7F9FA]' : 'bg-slate-50'
      }`}
    >
      <SplashOverlay />
      {!(isApp && (location.pathname === '/welcome' || isFirstWelcomeRoot)) && <Navbar />}
      <main className={`flex-1 ${hideBottomBar ? '' : 'pb-24'}`}>{children}</main>
      {!isApp && !hideFooter && <Footer />}
      {!hideBottomBar && <MobileBottomNav />}
    </div>
  );
}

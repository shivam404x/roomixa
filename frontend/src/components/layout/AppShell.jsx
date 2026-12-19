import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { SplashOverlay } from '../common/SplashOverlay';
import { useAppMode } from '../../utils/appMode';

export function AppShell({ children, hideFooter = false }) {
  const isApp = useAppMode();

  return (
    <div
      className={`flex min-h-screen flex-col text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${
        isApp ? 'bg-[#F7F9FA]' : 'bg-slate-50'
      }`}
    >
      <SplashOverlay />
      <Navbar />
      <main className={`flex-1 ${isApp ? 'pb-24' : ''}`}>{children}</main>
      {!isApp && !hideFooter && <Footer />}
      {isApp && <MobileBottomNav />}
    </div>
  );
}

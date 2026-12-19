import { useEffect, useState } from 'react';
import { Home } from 'lucide-react';
import { useAppMode } from '../../utils/appMode';

const SPLASH_KEY = 'roomixa_splash_shown';

export function SplashOverlay() {
  const isApp = useAppMode();
  const [visible, setVisible] = useState(() => {
    if (!isApp || typeof window === 'undefined') return false;
    return !window.sessionStorage.getItem(SPLASH_KEY);
  });

  useEffect(() => {
    if (!visible) return undefined;
    window.sessionStorage.setItem(SPLASH_KEY, '1');
    const timer = window.setTimeout(() => setVisible(false), 900);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      onClick={() => setVisible(false)}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-white px-6 pt-24 pb-0 dark:bg-slate-950"
    >
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#0D9458] text-white shadow-lg shadow-emerald-600/25">
          <Home className="h-10 w-10" strokeWidth={2.3} />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          ROOM<span className="text-[#0D9458]">IXA</span>
        </h1>
        <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          Find &bull; Connect &bull; Share
        </p>
      </div>

      <div className="w-full max-w-md overflow-hidden">
        <div className="h-24 w-full rounded-t-[100%] bg-gradient-to-b from-[#0D9458]/90 to-[#087343]" />
      </div>
    </div>
  );
}

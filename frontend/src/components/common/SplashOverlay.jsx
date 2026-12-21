import { useEffect, useState } from 'react';
import { RoomixaLogo } from './RoomixaLogo';
import { isNativeAppMode } from '../../utils/appMode';

const SPLASH_KEY = 'roomixa_splash_shown';

export function SplashOverlay({ onFinish }) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const isMobileOrApp = isNativeAppMode() || window.innerWidth < 768;
    return isMobileOrApp && !window.sessionStorage.getItem(SPLASH_KEY);
  });

  useEffect(() => {
    if (!visible) {
      onFinish?.();
      return undefined;
    }
    window.sessionStorage.setItem(SPLASH_KEY, '1');
    const timer = window.setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [visible, onFinish]);

  if (!visible) return null;

  return (
    <div
      onClick={() => {
        setVisible(false);
        onFinish?.();
      }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-gradient-to-b from-[#EAF3FE] via-[#F7FAFF] to-white pt-16 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950"
    >
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <RoomixaLogo size="xl" showText showTagline centered />
        <p className="mt-7 text-lg font-extrabold leading-snug text-slate-900 dark:text-white">
          Your Perfect
          <br />
          Roommate Awaits...
        </p>
      </div>

      {/* Sunny City & Park Students Welcome Illustration */}
      <div className="w-full max-w-lg overflow-hidden">
        <svg viewBox="0 0 400 185" className="block w-full" aria-hidden="true">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="hillGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#26B36D" />
              <stop offset="100%" stopColor="#0E9155" />
            </linearGradient>
          </defs>
          <rect width="400" height="185" fill="url(#skyGrad)" />
          <rect x="28" y="42" width="32" height="90" rx="3" fill="#cfe2f7" />
          <rect x="66" y="25" width="38" height="107" rx="3" fill="#bdd6f2" />
          <rect x="110" y="55" width="28" height="77" rx="3" fill="#dce9f7" />
          <rect x="262" y="48" width="30" height="84" rx="3" fill="#cfe2f7" />
          <rect x="298" y="22" width="40" height="110" rx="3" fill="#bdd6f2" />
          <rect x="344" y="40" width="32" height="92" rx="3" fill="#dce9f7" />
          <circle cx="46" cy="108" r="24" fill="#59d187" />
          <circle cx="88" cy="112" r="20" fill="#38bd6d" />
          <circle cx="316" cy="110" r="22" fill="#59d187" />
          <circle cx="356" cy="104" r="26" fill="#38bd6d" />
          <path d="M0 132 Q120 96 220 124 T400 112 V185 H0 Z" fill="url(#hillGrad)" />
          <path d="M0 156 Q200 128 400 154 V185 H0 Z" fill="#137AE5" opacity="0.22" />
          <circle cx="164" cy="118" r="9" fill="#f3c49b" />
          <path d="M156 116 Q164 106 172 115 Z" fill="#1e293b" />
          <path d="M152 128 Q164 124 176 128 L178 152 L150 152 Z" fill="#137AE5" />
          <circle cx="236" cy="118" r="9" fill="#eab68a" />
          <path d="M228 116 Q236 106 244 115 Z" fill="#0f172a" />
          <path d="M224 128 Q236 124 248 128 L250 152 L222 152 Z" fill="#facc15" />
        </svg>
      </div>
    </div>
  );
}

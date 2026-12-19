import { useEffect, useState } from 'react';

const APP_MODE_STORAGE_KEY = 'roomixa_app_mode';

export function isNativeAppMode() {
  if (typeof window === 'undefined') return false;

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('app') === '1' || params.get('native') === 'android') {
      window.sessionStorage.setItem(APP_MODE_STORAGE_KEY, '1');
      return true;
    }
    if (params.get('app') === '0') {
      window.sessionStorage.removeItem(APP_MODE_STORAGE_KEY);
      return false;
    }
  } catch {
    // ignore storage/URL errors
  }

  const isCapacitor =
    Boolean(window.Capacitor?.isNativePlatform?.()) ||
    /Capacitor/i.test(window.navigator?.userAgent || '');
  if (isCapacitor) return true;

  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true;
  if (isStandalone) return true;

  try {
    return window.sessionStorage.getItem(APP_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function useAppMode() {
  const [isApp, setIsApp] = useState(() => isNativeAppMode());

  useEffect(() => {
    const sync = () => {
      const next = isNativeAppMode();
      setIsApp(next);
      document.documentElement.classList.toggle('app-mode', next);
    };

    sync();
    const mq = window.matchMedia?.('(display-mode: standalone)');
    mq?.addEventListener?.('change', sync);
    window.addEventListener('popstate', sync);
    return () => {
      mq?.removeEventListener?.('change', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  return isApp;
}

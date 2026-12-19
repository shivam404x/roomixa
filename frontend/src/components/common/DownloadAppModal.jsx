import { useEffect, useState } from 'react';
import { Download, Smartphone, CheckCircle2, ExternalLink } from 'lucide-react';
import { Modal } from './Modal';
import { useToast } from '../../context/ToastContext';

export const APK_DOWNLOAD_URL =
  'https://github.com/shivam404x/roomixa/releases/download/android-latest/roomixa.apk';

export function usePwaInstall() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const checkStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsInstalled(Boolean(checkStandalone));

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  return { installPrompt, setInstallPrompt, isInstalled };
}

export function DownloadAppModal({ open, onClose }) {
  const toast = useToast();
  const { installPrompt, setInstallPrompt, isInstalled } = usePwaInstall();

  const handleInstallPwa = async () => {
    if (!installPrompt) {
      toast.info(
        'Browser menu (⋮) → "Add to Home screen" / "Install app" par click karein, ya niche se Android APK download karein!'
      );
      return;
    }
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      toast.success('ROOMIXA App installed on your device!');
      setInstallPrompt(null);
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Download ROOMIXA Android App (APK)"
      subtitle="Mobile app ki tarah use karein — 100% Free, fast & direct Roommates + Room Transfer access."
    >
      <div className="space-y-4">
        {/* Option 1: Direct Android APK Download */}
        <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800 dark:bg-brand-950/40">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                <Smartphone className="h-3 w-3" /> Android APK
              </span>
              <h3 className="mt-2 text-base font-extrabold text-slate-900 dark:text-white">
                ROOMIXA Mobile App (.apk)
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Direct phone me download aur install karein. Live updates automatically sync hote hain.
              </p>
            </div>
          </div>

          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
          >
            <Download className="h-4 w-4" />
            Download ROOMIXA.apk
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>

          <ul className="mt-3 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-600" />
              Download hone ke baad file open karke &ldquo;Allow from this source&rdquo; allow karein.
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-600" />
              APK ke andar Email / Gmail + Password se direct Sign Up aur Login smoothly chalta hai.
            </li>
          </ul>
        </div>

        {/* Option 2: Instant Installable Web App (PWA) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Instant Chrome App Install (No APK File Needed)
              </h4>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                1-click Google Sign-In ke saath home screen par native app ki tarah open karein.
              </p>
            </div>
            <button
              type="button"
              disabled={isInstalled}
              onClick={handleInstallPwa}
              className="shrink-0 rounded-xl border border-brand-300 bg-brand-50 px-4 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100 disabled:opacity-60 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300"
            >
              {isInstalled ? 'Already Installed' : 'Install App Now'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

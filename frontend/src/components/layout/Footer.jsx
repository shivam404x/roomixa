import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, ShieldCheck, GraduationCap, Smartphone } from 'lucide-react';
import { DownloadAppModal } from '../common/DownloadAppModal';

export function Footer() {
  const [appModalOpen, setAppModalOpen] = useState(false);
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <img src="/favicon.svg" alt="ROOMIXA" className="h-8 w-8 rounded-xl" />
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                ROOM<span className="text-brand-600">IXA</span>
              </span>
            </div>
            <p className="mt-2 text-xs font-bold uppercase tracking-wider text-brand-600">
              Find Your Roommate. Transfer Your Room. Save Brokerage.
            </p>
            <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              A 100% free platform for Indian students and working professionals: find compatible
              roommates and transfer existing rented rooms directly without brokers.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Zero Brokerage
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                <GraduationCap className="h-3.5 w-3.5" /> Student Verified
              </span>
              <button
                type="button"
                onClick={() => setAppModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3.5 py-1 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
              >
                <Smartphone className="h-3.5 w-3.5" /> Download App (APK)
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Core Services
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link to="/roommates" className="hover:text-brand-600">
                  Find Roommates
                </Link>
              </li>
              <li>
                <Link to="/room-transfer" className="font-semibold text-brand-600 hover:underline">
                  Student Room Transfer
                </Link>
              </li>
              <li>
                <Link to="/my-transfers" className="hover:text-brand-600">
                  My Room Transfers
                </Link>
              </li>
              <li>
                <Link to="/saved" className="hover:text-brand-600">
                  Saved Favourites
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Popular Student Hubs
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link to="/room-transfer?city=Delhi%20NCR" className="hover:text-brand-600">
                  Delhi NCR &amp; Noida
                </Link>
              </li>
              <li>
                <Link to="/room-transfer?city=Bengaluru" className="hover:text-brand-600">
                  Bengaluru
                </Link>
              </li>
              <li>
                <Link to="/room-transfer?city=Pune" className="hover:text-brand-600">
                  Pune
                </Link>
              </li>
              <li>
                <Link to="/room-transfer?city=Hyderabad" className="hover:text-brand-600">
                  Hyderabad
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800">
          <p>© {new Date().getFullYear()} ROOMIXA • 100% Free Forever.</p>
          <p>Final room transfers are subject to property owner approval • Zero brokerage</p>
        </div>
      </div>
      <DownloadAppModal open={appModalOpen} onClose={() => setAppModalOpen(false)} />
    </footer>
  );
}

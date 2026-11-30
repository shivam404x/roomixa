import { ShieldCheck, Sparkles, Clock, GraduationCap, ArrowRightLeft, BadgeCheck } from 'lucide-react';

export function VerificationBadge({ status, size = 'sm', label = 'Verified' }) {
  if (status === 'verified') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-emerald-50 font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800 ${
          size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
        }`}
        title="Verified by ROOMIXA Trust & Safety"
      >
        <ShieldCheck className={size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
        {label}
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
        <Clock className="h-3 w-3" />
        Pending Verification
      </span>
    );
  }
  return null;
}

export function VerifiedStudentBadge({ size = 'xs' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-emerald-50 font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800 ${
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      }`}
    >
      <GraduationCap className={size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      Verified Student
    </span>
  );
}

export function VerifiedPropertyBadge({ size = 'xs' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-teal-50 font-semibold text-teal-700 ring-1 ring-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-800 ${
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      }`}
    >
      <BadgeCheck className={size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      Verified Property
    </span>
  );
}

export function RoomTransferBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
      <ArrowRightLeft className="h-3 w-3" />
      Room Transfer
    </span>
  );
}

export function FreeBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
      <Sparkles className="h-3.5 w-3.5" />
      100% Free Forever • Zero Brokerage • Zero Hidden Charges
    </span>
  );
}

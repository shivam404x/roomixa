import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  HelpCircle,
  MessageSquare,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Info,
  ChevronRight,
  ChevronDown,
  Home,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { reportApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const FAQS = [
  {
    q: 'Is ROOMIXA 100% free without brokers?',
    a: 'Yes. Connecting with roommates and posting roommate needs is completely free. Room transfers involve zero brokerage (max tenant handover commission capped at ₹1,500 if requested by the outgoing tenant).',
  },
  {
    q: 'How does Room Transfer work?',
    a: 'Students vacating a rented flat or PG room post real photos, rent, deposit, and society details so incoming students can take over cleanly, subject to property owner approval.',
  },
  {
    q: 'Is my phone number or email hidden?',
    a: 'Yes. Personal contact details remain private unless you explicitly choose to connect, chat, or enable WhatsApp on your own room transfer post.',
  },
  {
    q: 'How do I get verified?',
    a: 'Open Profile -> Safety & Verification and submit your student or workplace ID note for review by the ROOMIXA trust team.',
  },
];

export function HelpSupportPage({ initialSection = 'menu' }) {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [section, setSection] = useState(searchParams.get('section') || initialSection); // 'menu' | 'faqs' | 'contact' | 'problem' | 'terms' | 'privacy' | 'about'

  useEffect(() => {
    const qSection = searchParams.get('section');
    if (qSection) setSection(qSection);
  }, [searchParams]);
  const [openFaq, setOpenFaq] = useState(0);
  const [reason, setReason] = useState('App issue or bug');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitProblem = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in first to submit a report.');
      return;
    }
    if (!details.trim()) {
      toast.error('Please describe the issue.');
      return;
    }
    setSubmitting(true);
    try {
      await reportApi.create({
        targetType: 'support',
        reason,
        details,
      });
      toast.success('Submitted! Our support team will check this shortly.');
      setDetails('');
      setSection('menu');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (section === 'terms') {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        <button
          type="button"
          onClick={() => setSection('menu')}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0D9458]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Support
        </button>

        <div className="rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F7EF] text-[#0D9458]">
            <FileText className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
            Terms &amp; Conditions
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Clear, student-friendly rules for using ROOMIXA safely.
          </p>

          <div className="mt-5 space-y-3 text-left text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              <strong>1. Zero Brokerage Community:</strong> Commercial brokers and spam agents are prohibited. Tenant handover fees cannot exceed ₹1,500.
            </p>
            <p>
              <strong>2. Property Owner Approval:</strong> Every room transfer is subject to final approval by the property owner or landlord. Never pay advance booking money before inspecting a room in person.
            </p>
            <p>
              <strong>3. Authentic Profiles:</strong> Use accurate details, honest photos, and respectful communication. Reported abuse or misleading listings lead to suspension.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'privacy') {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        <button
          type="button"
          onClick={() => setSection('menu')}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0D9458]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Support
        </button>

        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-[#0D9458]" />
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Privacy Policy
            </h1>
          </div>
          <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              <strong>Private Identifiers Protected:</strong> Your email address, login phone number, blocked list, and saved searches are never exposed on public roommate profiles.
            </p>
            <p>
              <strong>Location Control:</strong> GPS coordinates are optional and used solely to calculate distance to nearby societies and room transfers.
            </p>
            <p>
              <strong>Full Account Deletion:</strong> You can delete your roommate need post or permanently delete your account anytime from Settings.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'about') {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        <button
          type="button"
          onClick={() => setSection('menu')}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0D9458]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Support
        </button>

        <div className="rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D9458] text-white shadow-sm">
            <Home className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            ROOM<span className="text-[#0D9458]">IXA</span>
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500">Find &bull; Connect &bull; Share</p>
          <p className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Version 1.0.0
          </p>
          <p className="mt-1 text-xs text-slate-500">Built in India • Zero Brokerage Forever</p>
        </div>
      </div>
    );
  }

  if (section === 'faqs') {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        <button
          type="button"
          onClick={() => setSection('menu')}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0D9458]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Support
        </button>
        <div className="space-y-2.5">
          {FAQS.map((item, idx) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="flex w-full items-center justify-between gap-2 text-left text-sm font-extrabold text-slate-900 dark:text-white"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#0D9458] transition ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'problem' || section === 'contact') {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        <button
          type="button"
          onClick={() => setSection('menu')}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0D9458]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Support
        </button>

        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {section === 'contact' ? 'Contact Support' : 'Report a Problem'}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Email: <span className="font-bold text-[#0D9458]">support@roomixa.in</span>
          </p>

          <form onSubmit={handleSubmitProblem} className="mt-4 space-y-3">
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="App issue or bug">App issue or bug</option>
              <option value="Account or login help">Account or login help</option>
              <option value="Listing or safety question">Listing or safety question</option>
              <option value="Feature suggestion">Feature suggestion</option>
            </select>
            <textarea
              rows={4}
              required
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe what happened..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-[#0D9458] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0D9458] py-3 text-sm font-bold text-white shadow-sm disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Message
            </button>
          </form>
        </div>
      </div>
    );
  }

  const menuRows = [
    { key: 'faqs', label: 'FAQs', icon: HelpCircle },
    { key: 'contact', label: 'Contact Us', icon: MessageSquare },
    { key: 'problem', label: 'Report a Problem', icon: AlertTriangle },
    { key: 'terms', label: 'Terms & Conditions', icon: FileText },
    { key: 'privacy', label: 'Privacy Policy', icon: ShieldCheck },
    { key: 'about', label: 'About ROOMIXA', icon: Info },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 pb-8 pt-3">
      <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {menuRows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.key}
              type="button"
              onClick={() => setSection(row.key)}
              className="flex w-full items-center justify-between px-4 py-4 text-left transition active:bg-slate-50 dark:active:bg-slate-800/60"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                <Icon className="h-4.5 w-4.5 text-[#0D9458]" strokeWidth={1.9} />
                {row.label}
              </span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

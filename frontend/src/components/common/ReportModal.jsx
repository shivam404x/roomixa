import { useState } from 'react';
import { Flag, Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import { reportApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const USER_REASONS = [
  'Fake or impersonated profile',
  'Broker or commercial agent posing as flatmate',
  'Harassment or inappropriate messages',
  'Scam or advance payment fraud',
  'Other safety concern',
];

const PROPERTY_REASONS = [
  'Broker / paid agent listing (not zero brokerage)',
  'Misleading rent, photos, or availability',
  'Suspicious advance deposit scam',
  'Duplicate or spam listing',
  'Other issue',
];

export function ReportModal({ open, onClose, targetType, targetId, targetLabel }) {
  const reasons = targetType === 'property' ? PROPERTY_REASONS : USER_REASONS;
  const [reason, setReason] = useState(reasons[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await reportApi.create({ targetType, targetId, reason, details });
      toast.success('Report submitted. Thank you for keeping ROOMIXA safe.');
      setDetails('');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Report ${targetType === 'property' ? 'Listing' : 'Profile'}`}
      subtitle={targetLabel}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Reason for reporting
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {reasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Additional details
          </label>
          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share context so our moderation team can take swift action..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />}
            Submit Report
          </button>
        </div>
      </form>
    </Modal>
  );
}

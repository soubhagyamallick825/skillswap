import { AlertTriangle, RotateCcw, X } from 'lucide-react';

interface ResetModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetModal({ open, onClose, onConfirm }: ResetModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="reset-modal-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                Reset Demo Data?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Restores initial seed state
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          This will clear all custom bookings, created offers, ratings, and ledger entries from{' '}
          <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10">
            localStorage
          </code>{' '}
          and restore the 6 demo members (with Aarav Mehta back at 10 credits &amp; 0 active
          bookings).
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            Restore Seed Data
          </button>
        </div>
      </div>
    </div>
  );
}

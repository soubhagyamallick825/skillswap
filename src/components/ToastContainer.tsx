import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        const style = isSuccess
          ? 'border-lime-400/40 bg-white/95 dark:bg-[#111827]/95 text-slate-900 dark:text-lime-200 shadow-lg shadow-lime-500/10'
          : isError
            ? 'border-rose-400/50 bg-white/95 dark:bg-[#111827]/95 text-slate-900 dark:text-rose-200 shadow-lg shadow-rose-500/15'
            : 'border-cyan-400/40 bg-white/95 dark:bg-[#111827]/95 text-slate-900 dark:text-cyan-200 shadow-lg shadow-cyan-500/10';

        return (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 backdrop-blur-xl transition-all animate-in fade-in slide-in-from-bottom-2 ${style}`}
          >
            {isSuccess ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-lime-500 dark:text-lime-400 mt-0.5" />
            ) : isError ? (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-500 dark:text-rose-400 mt-0.5" />
            ) : (
              <Info className="h-5 w-5 shrink-0 text-cyan-500 dark:text-cyan-400 mt-0.5" />
            )}
            <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 opacity-60 hover:opacity-100 transition-opacity"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

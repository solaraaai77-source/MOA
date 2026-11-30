import React from 'react';
import { BellRing, CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAppContext();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6 left-4 right-4 sm:left-auto sm:right-4 z-50 flex flex-col gap-2.5 sm:w-full max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'reminder' ? (
            <BellRing className="w-4 h-4 text-[var(--theme-primary-text)]" />
          ) : toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          ) : toast.type === 'warning' ? (
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          ) : (
            <Info className="w-4 h-4 text-[var(--theme-primary-text)]" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] shadow-lg p-3.5 transition-all"
          >
            <div className="w-8 h-8 rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] flex items-center justify-center shrink-0 mt-0.5">
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[var(--theme-text)] truncate">
                {toast.title}
              </p>
              <p className="text-xs text-[var(--theme-text-muted)] mt-0.5 leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] rounded-lg cursor-pointer shrink-0"
              aria-label="알림 닫기"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useUiStore } from '@/stores/uiStore';

export const Toaster = () => {
  const toasts = useUiStore((s) => s.toasts);
  const dismiss = useUiStore((s) => s.dismissToast);
  return (
    <div
      className="pointer-events-none fixed inset-x-3 bottom-3 z-[90] flex flex-col items-center gap-2 md:inset-x-auto md:right-5 md:bottom-5 md:items-end"
      aria-live="polite"
      role="status"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-ember bg-grill/95 px-4 py-3 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)] backdrop-blur animate-fade-up"
        >
          {t.tone === 'success' ? (
            <CheckCircle2 size={20} className="shrink-0 text-lettuce" />
          ) : t.tone === 'error' ? (
            <AlertTriangle size={20} className="shrink-0 text-flame" />
          ) : (
            <Info size={20} className="shrink-0 text-cheese" />
          )}
          <p className="flex-1 text-sm leading-snug">{t.message}</p>
          {t.action && (
            <button
              type="button"
              className="rounded-full bg-cheese px-3 py-1.5 text-xs font-bold text-charcoal"
              onClick={() => {
                t.action?.run();
                dismiss(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
          <button
            type="button"
            aria-label="Dismiss notification"
            className="text-taupe hover:text-cream"
            onClick={() => dismiss(t.id)}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

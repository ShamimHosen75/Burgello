import { useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useFocusTrap } from '@/hooks/useFocusTrap';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** `drawer` slides from the right on desktop and from the bottom on mobile. */
  variant?: 'modal' | 'drawer';
  footer?: ReactNode;
  wide?: boolean;
  hideTitle?: boolean;
}

/** Accessible modal/drawer with focus trap, Escape to close and scroll lock. */
export const Dialog = ({
  open,
  onClose,
  title,
  children,
  variant = 'modal',
  footer,
  wide = false,
  hideTitle = false,
}: DialogProps) => {
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, open, onClose);
  if (!open) return null;

  const panelClass =
    variant === 'drawer'
      ? 'fixed inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[28px] md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[440px] md:rounded-none md:rounded-l-[28px] animate-[drawer-in_0.45s_var(--ease-out-expo)]'
      : `fixed left-1/2 top-1/2 max-h-[92dvh] w-[calc(100%-24px)] -translate-x-1/2 -translate-y-1/2 rounded-[28px] ${wide ? 'max-w-4xl' : 'max-w-xl'} animate-[modal-in_0.4s_var(--ease-out-expo)]`;

  return createPortal(
    <div className="fixed inset-0 z-[80]">
      <div
        className="absolute inset-0 bg-espresso/75 backdrop-blur-[3px] animate-[fade-in_0.3s_ease]"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`${panelClass} flex flex-col overflow-hidden border border-ember bg-charcoal shadow-2xl`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-ember/70 px-5 py-4 md:px-6">
          <h2 className={`font-display text-xl font-bold ${hideTitle ? 'sr-only' : ''}`}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-ember hover:border-cheese hover:text-cheese"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
          {children}
        </div>
        {footer && (
          <div className="border-t border-ember/70 bg-espresso/60 px-5 py-4 md:px-6">{footer}</div>
        )}
      </div>
    </div>,
    document.body,
  );
};

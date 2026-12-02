import { useEffect, type RefObject } from 'react';
import { lockScroll } from '@/animations/smoothScroll';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Traps focus inside `ref` while active, closes on Escape and restores focus on close. */
export const useFocusTrap = (
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!active) return;
    const root = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    const focusFirst = () => {
      const first =
        root?.querySelector<HTMLElement>('[data-autofocus]') ??
        root?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
    };
    const raf = requestAnimationFrame(focusFirst);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !root) return;
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null,
      );
      if (items.length === 0) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lockScroll(true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      lockScroll(false);
      previous?.focus?.();
    };
  }, [ref, active, onClose]);
};

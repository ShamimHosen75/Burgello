import { create } from 'zustand';

export interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
  action?: { label: string; run: () => void };
}

interface UiState {
  /** True once the preloader has faded, so intro animations start in view. */
  introDone: boolean;
  setIntroDone: () => void;
  cartOpen: boolean;
  checkoutOpen: boolean;
  mobileNavOpen: boolean;
  quickViewId: string | null;
  toasts: Toast[];
  bagPulse: number;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  setMobileNav: (open: boolean) => void;
  openQuickView: (id: string) => void;
  closeQuickView: () => void;
  toast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: number) => void;
  pulseBag: () => void;
}

let toastId = 0;

export const useUiStore = create<UiState>()((set, get) => ({
  introDone: false,
  setIntroDone: () => set({ introDone: true }),
  cartOpen: false,
  checkoutOpen: false,
  mobileNavOpen: false,
  quickViewId: null,
  toasts: [],
  bagPulse: 0,
  openCart: () => set({ cartOpen: true, mobileNavOpen: false }),
  closeCart: () => set({ cartOpen: false }),
  openCheckout: () => set({ checkoutOpen: true, cartOpen: false }),
  closeCheckout: () => set({ checkoutOpen: false }),
  setMobileNav: (open) => set({ mobileNavOpen: open }),
  openQuickView: (id) => set({ quickViewId: id }),
  closeQuickView: () => set({ quickViewId: null }),
  toast: (t) => {
    const id = ++toastId;
    set({ toasts: [...get().toasts.slice(-2), { ...t, id }] });
    window.setTimeout(() => get().dismissToast(id), 4200);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  pulseBag: () => set({ bagPulse: get().bagPulse + 1 }),
}));

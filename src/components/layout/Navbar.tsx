import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { brand } from '@/config/brand';
import { navItems, sectionIds } from '@/config/navigation';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { selectItemCount, useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { buttonClass } from '@/components/ui/Button';

const BagButton = () => {
  const count = useCartStore(selectItemCount);
  const openCart = useUiStore((s) => s.openCart);
  const pulse = useUiStore((s) => s.bagPulse);
  return (
    <button
      type="button"
      onClick={openCart}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-ember text-cream transition hover:border-cheese hover:text-cheese"
      aria-label={`Open shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`}
      data-testid="bag-button"
    >
      <ShoppingBag
        key={pulse}
        size={19}
        className={pulse ? 'animate-[bag-bump_0.6s_var(--ease-out-expo)]' : ''}
      />
      {count > 0 && (
        <span
          key={`c${count}`}
          className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-flame px-1 text-[0.68rem] font-extrabold text-cream animate-pop"
          data-testid="bag-count"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
};

export const Navbar = () => {
  const active = useActiveSection(sectionIds);
  const [scrolled, setScrolled] = useState(false);
  const mobileOpen = useUiStore((s) => s.mobileNavOpen);
  const setMobile = useUiStore((s) => s.setMobileNav);
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, mobileOpen, () => setMobile(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${scrolled ? 'border-b border-ember/60 bg-charcoal/80 backdrop-blur-md' : 'border-b border-transparent bg-gradient-to-b from-espresso/80 to-transparent'}`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-cheese focus:px-4 focus:py-2 focus:text-charcoal"
      >
        Skip to content
      </a>
      <nav
        className="container-x flex h-16 items-center justify-between gap-4 md:h-[72px]"
        aria-label="Main"
      >
        <a href="#home" className="flex items-center gap-2.5" aria-label="Burgello home">
          <img
            src={brand.logo.mark}
            alt=""
            width={256}
            height={296}
            className="h-9 w-auto md:h-10"
          />
          <span className="hidden rounded-[10px] bg-cream px-2.5 py-1 sm:block">
            <img
              src={brand.logo.wordmark}
              alt="Burgello"
              width={560}
              height={167}
              className="h-5 w-auto md:h-[22px]"
            />
          </span>
        </a>
        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active === item.id ? 'true' : undefined}
                className={`group relative whitespace-nowrap rounded-full px-2.5 py-2 text-[0.7rem] font-bold uppercase tracking-[0.12em] transition-colors xl:px-3.5 xl:text-[0.72rem] xl:tracking-[0.16em] ${active === item.id ? 'text-cheese' : 'text-cream/75 hover:text-cream'}`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-2.5 -bottom-0.5 xl:inset-x-3.5 h-[2px] origin-left rounded bg-flame transition-transform duration-300 ${active === item.id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                />
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a href="#build" className={buttonClass('primary', 'sm', 'hidden md:inline-flex')}>
            Order Now
          </a>
          <BagButton />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ember lg:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobile(true)}
          >
            <Menu size={19} />
          </button>
        </div>
      </nav>

      {mobileOpen &&
        createPortal(
          <div className="fixed inset-0 z-[85] lg:hidden">
            <div
              className="absolute inset-0 bg-espresso/80 backdrop-blur-sm animate-[fade-in_0.25s_ease]"
              onClick={() => setMobile(false)}
              aria-hidden
            />
            <div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="absolute inset-y-0 right-0 flex w-[min(86vw,360px)] flex-col border-l border-ember bg-charcoal p-6 animate-[drawer-in_0.4s_var(--ease-out-expo)]"
            >
              <div className="flex items-center justify-between">
                <img src={brand.logo.mark} alt="Burgello" className="h-10 w-auto" />
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ember"
                  aria-label="Close menu"
                  onClick={() => setMobile(false)}
                >
                  <X size={19} />
                </button>
              </div>
              <ul className="mt-10 flex flex-col gap-1">
                {navItems.map((item, i) => (
                  <li
                    key={item.id}
                    style={{ animationDelay: `${i * 50}ms` }}
                    className="animate-fade-up"
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={() => setMobile(false)}
                      className={`block rounded-xl px-3 py-3 font-display text-2xl font-bold ${active === item.id ? 'text-cheese' : 'text-cream'}`}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href="#build"
                onClick={() => setMobile(false)}
                className={buttonClass('primary', 'lg', 'mt-auto w-full')}
              >
                Build Your Own
              </a>
            </div>
          </div>,
          document.body,
        )}
    </header>
  );
};

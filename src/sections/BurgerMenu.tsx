import { scrollToElement } from '@/animations/smoothScroll';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGsap } from '@/animations/gsap';
import { textReveal } from '@/animations/presets';
import { buttonClass } from '@/components/ui/Button';
import { ProductCard } from '@/components/product/ProductCard';
import { Eyebrow, Headline } from '@/components/ui/Headline';
import { productCategories } from '@/data/categories';
import { products } from '@/data/products';
import type { ProductCategoryId } from '@/types';

type Filter = 'all' | ProductCategoryId;

/** Cards shown before "See all items". */
export const MENU_PREVIEW_COUNT = 8;

export const BurgerMenu = () => {
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [showAll, setShowAll] = useState(false);
  const visible = useMemo(
    () => (filter === 'all' ? products : products.filter((p) => p.category === filter)),
    [filter],
  );
  const tabs = useMemo(
    () => productCategories.filter((c) => products.some((p) => p.category === c.id)),
    [],
  );

  useGsap(root, ({ reduced, q }) => {
    textReveal(q('[data-line]'), root.current!, reduced);
  });

  useGsap(
    grid,
    ({ reduced, q }) => {
      const cards = q('[data-card]');
      if (reduced) return;
      gsap.set(cards, { y: 60, opacity: 0 });
      ScrollTrigger.batch(cards, {
        start: 'top 90%',
        onEnter: (batch) =>
          gsap.to(batch, { y: 0, opacity: 1, stagger: 0.08, duration: 0.7, overwrite: true }),
      });
    },
    [filter, showAll],
  );

  const shown = showAll ? visible : visible.slice(0, MENU_PREVIEW_COUNT);
  const hiddenCount = visible.length - shown.length;
  const chooseFilter = (id: Filter) => {
    setFilter(id);
    setShowAll(false);
  };
  const showFewer = () => {
    setShowAll(false);
    scrollToElement(root.current);
  };

  return (
    <section
      id="menu"
      ref={root}
      className="relative bg-charcoal py-24 md:py-32"
      aria-labelledby="menu-title"
    >
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>The full menu</Eyebrow>
          <Headline
            id="menu-title"
            className="display-l mt-4"
            lines={[{ text: 'One signature.' }, { text: 'Endless cravings.', accent: 'cheese' }]}
          />
          <p className="mt-5 text-taupe">
            From flame-grilled classics to crunchy chicken, smash burgers, combos and sides. Pick a
            favourite or build your own.
          </p>
        </div>

        <div
          className="no-scrollbar -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:justify-center md:px-0"
          role="tablist"
          aria-label="Menu categories"
        >
          {[{ id: 'all' as const, label: 'All' }, ...tabs].map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={filter === c.id}
              onClick={() => chooseFilter(c.id)}
              className={`h-10 shrink-0 rounded-full px-4 text-[0.78rem] font-bold uppercase tracking-wider transition ${filter === c.id ? 'bg-cheese text-charcoal' : 'border border-ember text-cream/80 hover:border-cheese hover:text-cream'}`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div
          ref={grid}
          id="menu-grid"
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          role="tabpanel"
          aria-live="polite"
        >
          {shown.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {(hiddenCount > 0 || showAll) && visible.length > MENU_PREVIEW_COUNT && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={showAll ? showFewer : () => setShowAll(true)}
              aria-expanded={showAll}
              aria-controls="menu-grid"
              className={buttonClass('ghost', 'lg')}
              data-testid="menu-see-all"
            >
              {showAll ? (
                <>
                  Show fewer <ChevronUp size={18} />
                </>
              ) : (
                <>
                  See all items ({visible.length}) <ChevronDown size={18} />
                </>
              )}
            </button>
          </div>
        )}
        <p className="mt-10 text-center text-xs text-taupe">
          Menu items and prices are demonstration values and may change. Burgello confirms final
          prices with every order.
        </p>
      </div>
    </section>
  );
};

import { lazy, useEffect, useRef, useState } from 'react';
import { Box, Layers, Orbit, Pause, Play, RotateCcw, ShoppingBag, X } from 'lucide-react';
import { useGsap } from '@/animations/gsap';
import { textReveal } from '@/animations/presets';
import { FallbackStack } from '@/components/burger-builder/FallbackStack';
import { IngredientCard } from '@/components/burger-builder/IngredientCard';
import {
  OrderSummary,
  useBuilderPrice,
  useCommitBurger,
} from '@/components/burger-builder/OrderSummary';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import { Eyebrow, Headline } from '@/components/ui/Headline';
import { ingredientCategories } from '@/data/categories';
import { getIngredient, ingredients } from '@/data/ingredients';
import { useInView } from '@/hooks/useInView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { track } from '@/services/analytics';
import { useBuilderStore, type ViewMode } from '@/stores/builderStore';
import { categoryUnits, hasFilling } from '@/utils/builderRules';
import { formatMoney } from '@/utils/money';
import type { IngredientCategoryId } from '@/types';

const BuilderScene = lazy(() => import('@/scenes/BuilderScene'));

const PriceBadge = () => {
  const { total, quantity } = useBuilderPrice();
  const lastChange = useBuilderStore((s) => s.lastChange);
  const delta = lastChange
    ? (getIngredient(lastChange.id)?.price ?? 0) * lastChange.delta * quantity
    : 0;
  return (
    <div className="absolute right-4 top-4 z-10 text-right md:right-6 md:top-6" aria-live="polite">
      <p className="text-[0.62rem] font-bold uppercase tracking-[0.24em] text-taupe">Live price</p>
      <p
        className="font-wide text-2xl font-extrabold text-cheese tabular-nums md:text-4xl"
        data-testid="builder-price-badge"
      >
        {formatMoney(total)}
      </p>
      {lastChange && delta !== 0 && (
        <p
          key={lastChange.at}
          className={`mt-1 text-xs font-bold animate-fade-up ${delta > 0 ? 'text-lettuce' : 'text-flame'}`}
        >
          {delta > 0 ? '+' : '−'}
          {formatMoney(Math.abs(delta))}
        </p>
      )}
    </div>
  );
};

const modes: { id: ViewMode; label: string; icon: typeof Box }[] = [
  { id: 'assembled', label: 'Assembled', icon: Box },
  { id: 'exploded', label: 'Exploded', icon: Layers },
  { id: 'orbit', label: '360°', icon: Orbit },
];

const ViewControls = () => {
  const viewMode = useBuilderStore((s) => s.viewMode);
  const setViewMode = useBuilderStore((s) => s.setViewMode);
  const explode = useBuilderStore((s) => s.explode);
  const setExplode = useBuilderStore((s) => s.setExplode);
  const autoRotate = useBuilderStore((s) => s.autoRotate);
  const setAutoRotate = useBuilderStore((s) => s.setAutoRotate);
  const resetView = useBuilderStore((s) => s.resetView);
  return (
    <div className="absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-center gap-2 md:inset-x-6 md:bottom-5">
      <div
        className="flex rounded-full border border-ember bg-espresso/80 p-1 backdrop-blur"
        role="radiogroup"
        aria-label="View mode"
      >
        {modes.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={viewMode === id}
            onClick={() => setViewMode(id)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[0.7rem] font-bold uppercase tracking-wider transition ${viewMode === id ? 'bg-cheese text-charcoal' : 'text-cream/80 hover:text-cream'}`}
          >
            <Icon size={14} /> <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>
      <label className="flex h-11 items-center gap-2 rounded-full border border-ember bg-espresso/80 px-3 text-[0.7rem] font-bold uppercase tracking-wider backdrop-blur">
        <span className="hidden sm:inline">Layers</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(explode * 100)}
          onChange={(e) => setExplode(Number(e.target.value) / 100)}
          className="w-20 accent-[#FFB52E] md:w-28"
          aria-label="Distance between layers"
          aria-valuetext={`${Math.round(explode * 100)}% exploded`}
        />
      </label>
      <button
        type="button"
        onClick={() => setAutoRotate(!autoRotate)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ember bg-espresso/80 backdrop-blur hover:text-cheese"
        aria-label={autoRotate ? 'Pause auto rotation' : 'Start auto rotation'}
        aria-pressed={autoRotate}
      >
        {autoRotate ? <Pause size={15} /> : <Play size={15} />}
      </button>
      <button
        type="button"
        onClick={resetView}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ember bg-espresso/80 backdrop-blur hover:text-cheese"
        aria-label="Reset view"
      >
        <RotateCcw size={15} />
      </button>
    </div>
  );
};

const MobilePriceBar = ({ visible }: { visible: boolean }) => {
  const { total } = useBuilderPrice();
  const commit = useCommitBurger();
  const editing = useBuilderStore((s) => s.editingKey);
  const ready = useBuilderStore((s) => hasFilling(s.config));
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-ember bg-charcoal/95 px-4 py-3 backdrop-blur transition-transform duration-300 lg:hidden ${visible ? 'translate-y-0' : 'translate-y-full'}`}
      aria-hidden={!visible}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-taupe">
            Your burger
          </p>
          <p className="font-display text-xl font-extrabold text-cheese tabular-nums">
            {formatMoney(total)}
          </p>
        </div>
        <button
          type="button"
          onClick={commit}
          tabIndex={visible ? 0 : -1}
          aria-disabled={!ready}
          className={`inline-flex h-12 items-center gap-2 rounded-full bg-cheese px-5 text-sm font-extrabold text-charcoal transition-opacity ${ready ? '' : 'opacity-50'}`}
        >
          <ShoppingBag size={17} /> {editing ? 'Update bag' : 'Add to cart'}
        </button>
      </div>
    </div>
  );
};

export const BurgerBuilder = () => {
  const root = useRef<HTMLElement>(null);
  const [category, setCategory] = useState<IngredientCategoryId>('patty');
  const config = useBuilderStore((s) => s.config);
  const editingKey = useBuilderStore((s) => s.editingKey);
  const stopEditing = useBuilderStore((s) => s.stopEditing);
  const fine = useMediaQuery('(pointer: fine)');
  const inView = useInView(root, '-35% 0px -35% 0px');
  const tracked = useRef(false);

  useEffect(() => {
    if (inView && !tracked.current) {
      tracked.current = true;
      track('builder_open', { source: 'scroll' });
    }
  }, [inView]);

  useGsap(root, ({ reduced, q }) => {
    textReveal(q('[data-line]'), root.current!, reduced);
  });

  const items = ingredients.filter((i) => i.category === category);
  const activeCategory = ingredientCategories.find((c) => c.id === category)!;

  return (
    <section
      id="build"
      ref={root}
      className="relative overflow-x-clip bg-charcoal pb-28 pt-10 md:pb-32 lg:pb-32"
      aria-labelledby="build-title"
    >
      <div className="container-x">
        <div className="max-w-2xl">
          <Eyebrow>Burger builder</Eyebrow>
          <Headline
            id="build-title"
            className="display-l mt-4"
            lines={[
              { text: 'Build it.' },
              { text: 'Stack it.' },
              { text: 'Own it.', accent: 'cheese' },
            ]}
          />
          <p className="mt-4 text-lg text-taupe">Your burger. Your ingredients. Your rules.</p>
        </div>

        {editingKey && (
          <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-cheese/50 bg-cheese/10 px-4 py-3 text-sm">
            <span>You are editing a custom burger from your bag.</span>
            <button
              type="button"
              onClick={stopEditing}
              className="inline-flex items-center gap-1 font-bold text-cheese"
            >
              <X size={14} /> Stop editing
            </button>
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-8">
          {/* Visualisation (first on mobile) */}
          <div className="order-1 min-w-0 lg:order-2">
            <div className="sticky top-16 z-20 overflow-hidden rounded-[28px] border border-ember bg-gradient-to-b from-grill to-espresso md:top-20 lg:top-24">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-[15%] top-[20%] h-1/2 rounded-full bg-flame/25 blur-[90px]"
              />
              <PriceBadge />
              <SceneCanvas
                className="h-[44svh] min-h-[300px] md:h-[56vh] lg:h-[min(72vh,680px)]"
                label="Your custom burger in 3D, updating as you add ingredients"
                fallback={<FallbackStack />}
                camera={{ position: [0, 2.2, 8], fov: 32 }}
                rootMargin="600px"
              >
                <BuilderScene interactive={fine} />
              </SceneCanvas>
              <ViewControls />
            </div>
          </div>

          {/* Controls */}
          <div className="order-2 min-w-0 lg:order-1">
            <div
              className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0"
              role="tablist"
              aria-label="Ingredient categories"
            >
              {ingredientCategories.map((c) => {
                const count = c.id === 'bun' ? 1 : categoryUnits(config, c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={category === c.id}
                    aria-controls="ingredient-panel"
                    onClick={() => setCategory(c.id)}
                    className={`flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[0.75rem] font-bold uppercase tracking-wider transition ${category === c.id ? 'bg-cream text-charcoal' : 'border border-ember text-cream/80 hover:border-cream/40'}`}
                  >
                    <span
                      className={`text-[0.65rem] ${category === c.id ? 'text-flame' : 'text-taupe'}`}
                    >
                      {c.letter}
                    </span>
                    {c.label}
                    {count > 0 && (
                      <span className="rounded-full bg-cheese px-1.5 text-[0.62rem] text-charcoal">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div id="ingredient-panel" role="tabpanel" className="mt-5">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-2xl font-bold">{activeCategory.label}</h3>
                <p className="text-xs text-taupe">{activeCategory.description}</p>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((ing) => (
                  <IngredientCard key={ing.id} ingredient={ing} />
                ))}
              </div>
              {category === 'extra' && (
                <p className="mt-3 text-xs text-taupe">
                  Meal extras are served on the side and are not stacked inside the burger.
                </p>
              )}
            </div>
            <div className="mt-6">
              <OrderSummary />
            </div>
            <p className="mt-3 text-xs text-taupe">
              Demonstration prices. 3D ingredients are stylised procedural models, not photographs
              of the final food.
            </p>
          </div>
        </div>
      </div>
      <MobilePriceBar visible={inView} />
    </section>
  );
};

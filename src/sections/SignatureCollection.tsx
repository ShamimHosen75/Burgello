import { scrollToElement } from '@/animations/smoothScroll';
import { ChevronLeft, ChevronRight, ShoppingBag, X, Zap } from 'lucide-react';
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { gsap, useGsap } from '@/animations/gsap';
import { floatLoop, textReveal } from '@/animations/presets';
import { useAddToCart } from '@/components/product/useAddToCart';
import { Button, IconButton } from '@/components/ui/Button';
import { Eyebrow, Headline } from '@/components/ui/Headline';
import { Img } from '@/components/ui/Img';
import { signatureProducts } from '@/data/products';
import { recipes } from '@/data/recipes';
import { track } from '@/services/analytics';
import { useBuilderStore } from '@/stores/builderStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { formatMoney } from '@/utils/money';

const N = signatureProducts.length;
const wrap = (i: number) => ((i % N) + N) % N;

/** Position of a slide relative to the active one, in the reference's corner-preview layout. */
const slideStyle = (offset: number, detail: boolean, narrow: boolean): React.CSSProperties => {
  if (offset === 0) {
    return detail
      ? {
          transform: 'translate(-50%, -50%) translateX(clamp(0px, 20vw, 300px)) scale(1.08)',
          opacity: 1,
          zIndex: 3,
        }
      : { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, zIndex: 3 };
  }
  if (Math.abs(offset) === 1) {
    const side = offset < 0 ? -1 : 1;
    return {
      transform: narrow
        ? `translate(-50%, -50%) translate(${side * 46}vw, -4vh) scale(0.34)`
        : `translate(-50%, -50%) translate(calc(${side} * min(40vw, 520px)), clamp(120px, 22vh, 220px)) scale(0.42)`,
      opacity: detail ? 0 : narrow ? 0.55 : 0.85,
      zIndex: 2,
    };
  }
  return {
    transform: `translate(-50%, -50%) translateX(${offset < 0 ? -70 : 70}vw) scale(0.3)`,
    opacity: 0,
    zIndex: 1,
  };
};

export const SignatureCollection = () => {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [detail, setDetail] = useState(false);
  const drag = useRef<{ x: number; t: number } | null>(null);
  const addToCart = useAddToCart();
  const loadBuilder = useBuilderStore((s) => s.load);
  const product = signatureProducts[index]!;
  const narrow = useMediaQuery('(max-width: 767px)');

  const go = useCallback((dir: number) => {
    setIndex((i) => {
      const next = wrap(i + dir);
      track('product_view', { item_id: signatureProducts[next]!.id, source: 'signature' });
      return next;
    });
  }, []);

  useGsap(root, ({ reduced, q }) => {
    textReveal(q('[data-line]'), root.current!, reduced);
    q('[data-float]').forEach((el, i) =>
      floatLoop(el, reduced, { duration: 3 + i * 0.7, delay: i * 0.3 }),
    );
    if (!reduced)
      gsap.from(q('[data-stage]'), {
        y: 80,
        opacity: 0,
        duration: 1.1,
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      });
  });

  // Detail panel stagger whenever it opens or the product changes while open.
  const detailRef = useRef<HTMLDivElement>(null);
  useGsap(
    detailRef,
    ({ reduced, q }) => {
      if (detail && !reduced)
        gsap.from(q('[data-detail-item]'), { x: -40, opacity: 0, duration: 0.6, stagger: 0.07 });
    },
    [detail, index],
  );

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Escape') setDetail(false);
  };
  const onPointerDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, t: Date.now() };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 45 && Date.now() - start.t < 800) go(dx < 0 ? 1 : -1);
  };

  const customise = () => {
    const recipe = recipes[product.id];
    if (recipe) loadBuilder(recipe);
    track('builder_open', { source: 'signature', item_id: product.id });
    scrollToElement(document.getElementById('build'));
  };

  return (
    <section
      id="signature"
      ref={root}
      className="relative overflow-hidden bg-charcoal py-20 md:py-28"
      aria-labelledby="signature-title"
      aria-roledescription="carousel"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-flame/15 blur-[110px]" />
        <img
          data-float
          src="/images/ingredients/veg-tomato.webp"
          alt=""
          className="absolute left-[4%] top-[12%] w-16 opacity-80 md:w-24"
          style={{ ['--r' as string]: '-20deg' }}
        />
        <img
          data-float
          src="/images/ingredients/veg-lettuce.webp"
          alt=""
          className="absolute right-[5%] top-[10%] w-20 opacity-80 md:w-28"
        />
        <img
          data-float
          src="/images/ingredients/veg-jalapeno.webp"
          alt=""
          className="absolute right-[14%] top-[34%] hidden w-14 opacity-70 md:block"
        />
      </div>

      <div className="container-x relative text-center">
        <Eyebrow className="justify-center">Signature collection</Eyebrow>
        <Headline
          id="signature-title"
          className="display-l mt-4"
          lines={[{ text: 'The Signature' }, { text: 'Five.', accent: 'cheese' }]}
        />
      </div>

      <div
        data-stage
        className="relative mx-auto mt-4 h-[clamp(480px,68vh,700px)] w-full max-w-[1400px] touch-pan-y select-none outline-none"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        aria-label="Signature burgers. Use left and right arrow keys to browse."
      >
        {signatureProducts.map((p, i) => {
          let offset = i - index;
          if (offset > N / 2) offset -= N;
          if (offset < -N / 2) offset += N;
          const isActive = offset === 0;
          return (
            <button
              key={p.id}
              type="button"
              className="absolute left-1/2 top-[42%] w-[min(74vw,460px)] transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] md:w-[min(40vw,500px)]"
              style={slideStyle(offset, detail, narrow)}
              onClick={() => (isActive ? setDetail((d) => !d) : go(offset))}
              aria-label={
                isActive ? `${detail ? 'Close' : 'Open'} details for ${p.name}` : `Show ${p.name}`
              }
              tabIndex={Math.abs(offset) <= 1 && !(detail && !isActive) ? 0 : -1}
              aria-hidden={Math.abs(offset) > 1}
              data-testid={isActive ? 'signature-active' : undefined}
            >
              <Img
                src={p.image}
                alt={p.imageAlt}
                className="mx-auto aspect-square w-full object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,0.65)]"
                draggable={false}
              />
            </button>
          );
        })}

        {/* Carousel caption */}
        <div
          className={`absolute inset-x-0 bottom-[8%] mx-auto max-w-md px-6 text-center transition-all duration-500 md:bottom-[6%] ${detail ? 'pointer-events-none translate-y-6 opacity-0' : 'opacity-100'}`}
          aria-live="polite"
        >
          <p className="eyebrow text-taupe">
            {String(index + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
          </p>
          <h3
            className="mt-2 font-display text-3xl font-bold md:text-4xl"
            data-testid="signature-name"
          >
            {product.name}
          </h3>
          <p className="mt-2 text-sm text-taupe md:text-base">{product.tagline}</p>
          <p className="mt-2 font-bold text-cheese">{formatMoney(product.price)}</p>
        </div>

        {/* Split detail panel (reference: centred burger → split product detail) */}
        <div
          ref={detailRef}
          className={`absolute inset-y-0 left-0 z-10 flex w-full items-end px-5 pb-6 transition-opacity duration-500 md:w-1/2 md:items-center md:pl-[max(32px,calc((100vw-1240px)/2+32px))] md:pb-0 ${detail ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          aria-hidden={!detail}
        >
          <div className="w-full max-w-md rounded-[24px] border border-ember bg-charcoal/85 p-6 backdrop-blur md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <div data-detail-item className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-ember px-3 py-1 text-[0.7rem] font-bold uppercase tracking-widest text-taupe">
                Signature
              </span>
              {product.badge && (
                <span className="rounded-full bg-cheese px-3 py-1 text-[0.7rem] font-extrabold uppercase tracking-widest text-charcoal">
                  {product.badge}
                </span>
              )}
            </div>
            <h3
              data-detail-item
              className="mt-4 font-wide text-3xl font-extrabold uppercase leading-[0.95] md:text-5xl"
            >
              {product.name}
            </h3>
            <p data-detail-item className="mt-4 text-sm leading-relaxed text-taupe md:text-base">
              {product.description}
            </p>
            <ul data-detail-item className="mt-4 flex flex-wrap gap-2" aria-label="Ingredients">
              {product.ingredientLabels.map((l) => (
                <li
                  key={l}
                  className="rounded-full bg-grill px-3 py-1 text-xs font-semibold text-cream/85"
                >
                  {l}
                </li>
              ))}
            </ul>
            <div data-detail-item className="mt-6 flex flex-wrap items-center gap-3">
              <span className="mr-2 font-display text-3xl font-extrabold text-cheese">
                {formatMoney(product.price)}
              </span>
              <Button
                variant="accent"
                size="sm"
                icon={<ShoppingBag size={16} />}
                onClick={() => addToCart(product.id)}
                tabIndex={detail ? 0 : -1}
              >
                Add to Cart
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<Zap size={16} />}
                onClick={() => addToCart(product.id, 1, { openCart: true })}
                tabIndex={detail ? 0 : -1}
              >
                Order Now
              </Button>
            </div>
            <div data-detail-item className="mt-4 flex items-center gap-4 text-sm">
              <button
                type="button"
                className="font-bold text-cream underline decoration-flame underline-offset-4 hover:text-cheese"
                onClick={customise}
                tabIndex={detail ? 0 : -1}
              >
                Customise this burger
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-taupe hover:text-cream"
                onClick={() => setDetail(false)}
                tabIndex={detail ? 0 : -1}
              >
                <X size={14} /> Back to collection
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x relative mt-2 flex items-center justify-center gap-5">
        <IconButton label="Previous burger" onClick={() => go(-1)}>
          <ChevronLeft size={20} />
        </IconButton>
        <div className="flex gap-2" role="tablist" aria-label="Choose a signature burger">
          {signatureProducts.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={p.name}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-cheese' : 'w-2.5 bg-ember hover:bg-taupe'}`}
            />
          ))}
        </div>
        <IconButton label="Next burger" onClick={() => go(1)} data-testid="signature-next">
          <ChevronRight size={20} />
        </IconButton>
      </div>
    </section>
  );
};

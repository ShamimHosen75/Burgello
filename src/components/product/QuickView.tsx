import { scrollToElement } from '@/animations/smoothScroll';
import { ShoppingBag, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Img } from '@/components/ui/Img';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { getProduct } from '@/data/products';
import { recipes } from '@/data/recipes';
import { track } from '@/services/analytics';
import { useBuilderStore } from '@/stores/builderStore';
import { useUiStore } from '@/stores/uiStore';
import { formatMoney } from '@/utils/money';
import { useAddToCart } from './useAddToCart';

export const QuickView = () => {
  const id = useUiStore((s) => s.quickViewId);
  const close = useUiStore((s) => s.closeQuickView);
  const product = id ? getProduct(id) : undefined;
  const [qty, setQty] = useState(1);
  const addToCart = useAddToCart();
  const load = useBuilderStore((s) => s.load);

  useEffect(() => {
    if (product) {
      setQty(1);
      track('product_view', { item_id: product.id, source: 'quick_view' });
    }
  }, [product]);

  if (!product) return null;
  const recipe = recipes[product.id];

  return (
    <Dialog open onClose={close} title={product.name} wide hideTitle>
      <div className="grid gap-6 p-5 md:grid-cols-2 md:p-8">
        <div className="relative flex items-center justify-center rounded-[22px] bg-gradient-to-b from-espresso to-grill p-6">
          <div aria-hidden className="absolute inset-[20%] rounded-full bg-flame/25 blur-3xl" />
          <Img
            src={product.image}
            alt={product.imageAlt}
            className="relative aspect-square w-full max-w-sm object-contain"
            loading="eager"
          />
        </div>
        <div className="flex flex-col">
          {product.badge && (
            <span className="w-fit rounded-full bg-cheese px-3 py-1 text-[0.68rem] font-extrabold uppercase tracking-widest text-charcoal">
              {product.badge}
            </span>
          )}
          <h3 className="mt-3 font-wide text-3xl font-extrabold uppercase leading-none">
            {product.name}
          </h3>
          <p className="mt-2 font-semibold text-cream/80">{product.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-taupe">{product.description}</p>
          <h4 className="mt-5 eyebrow text-taupe">Highlights</h4>
          <ul className="mt-2 flex flex-wrap gap-2">
            {product.ingredientLabels.map((l) => (
              <li key={l} className="rounded-full bg-grill px-3 py-1 text-xs font-semibold">
                {l}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-taupe">
            Allergen information is being verified. Please ask Burgello before ordering if you have
            an allergy.
          </p>
          <div className="mt-auto pt-6">
            <p className="font-display text-3xl font-extrabold text-cheese">
              {formatMoney((product.salePrice ?? product.price) * qty)}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <QuantityStepper value={qty} onChange={setQty} label="quantity" />
              <Button
                variant="accent"
                icon={<ShoppingBag size={16} />}
                onClick={() => addToCart(product.id, qty) && close()}
                disabled={!product.available}
                data-autofocus
              >
                Add to Cart
              </Button>
            </div>
            {recipe && (
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-cream underline decoration-flame underline-offset-4 hover:text-cheese"
                onClick={() => {
                  load(recipe);
                  close();
                  scrollToElement(document.getElementById('build'));
                }}
              >
                <Wand2 size={15} /> Customise in the burger builder
              </button>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
};

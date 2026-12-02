import { Check, Eye, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { productCategories } from '@/data/categories';
import { Img } from '@/components/ui/Img';
import { useUiStore } from '@/stores/uiStore';
import { formatMoney } from '@/utils/money';
import type { Product } from '@/types';
import { useAddToCart } from './useAddToCart';

const categoryLabel = (id: string) => productCategories.find((c) => c.id === id)?.label ?? id;

export const ProductCard = ({ product }: { product: Product }) => {
  const [added, setAdded] = useState(false);
  const addToCart = useAddToCart();
  const openQuickView = useUiStore((s) => s.openQuickView);

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(t);
  }, [added]);

  const price = product.salePrice ?? product.price;

  return (
    <article
      data-card
      className="card group relative flex h-full flex-col overflow-hidden transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1.5 hover:border-cheese/50 hover:shadow-[0_30px_80px_-30px_rgb(244_81_30/0.45)]"
      data-testid="product-card"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-espresso">
        <Img
          src={product.image}
          alt={product.imageAlt}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-grill/70 via-transparent to-transparent"
        />
        {product.badge && (
          <span className="absolute right-3 top-3 rounded-full bg-cheese px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-widest text-charcoal">
            {product.badge}
          </span>
        )}
        {!product.available && (
          <span className="absolute left-3 top-3 rounded-full bg-espresso/90 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-widest text-taupe">
            Unavailable
          </span>
        )}
        <button
          type="button"
          onClick={() => openQuickView(product.id)}
          className="absolute bottom-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-ember bg-espresso/80 text-cream opacity-100 backdrop-blur transition hover:border-cheese hover:text-cheese md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye size={17} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-taupe">
            {categoryLabel(product.category)}
          </p>
          {product.rating && (
            <p className="text-xs font-bold text-cheese" title={`Source: ${product.rating.source}`}>
              ★ {product.rating.value.toFixed(1)} ({product.rating.count})
            </p>
          )}
        </div>
        <h3 className="mt-2 font-display text-[1.45rem] font-bold leading-tight transition-colors group-hover:text-cheese">
          {product.name}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-taupe">
          {product.description}
        </p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Highlights">
          {product.ingredientLabels.slice(0, 4).map((l) => (
            <li
              key={l}
              className="rounded-full border border-ember px-2.5 py-1 text-[0.7rem] font-semibold text-cream/80"
            >
              {l}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-taupe">Price</p>
            <p className="font-display text-2xl font-extrabold text-cheese">
              {formatMoney(price)}
              {product.salePrice !== undefined && (
                <span className="ml-2 text-sm font-semibold text-taupe line-through">
                  {formatMoney(product.price)}
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={!product.available}
            onClick={() => addToCart(product.id) && setAdded(true)}
            className={`inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-[0.75rem] font-extrabold uppercase tracking-wider transition-all duration-300 disabled:opacity-40 ${added ? 'bg-lettuce text-charcoal' : 'border border-ember text-cream hover:border-cheese hover:bg-cheese hover:text-charcoal'}`}
            aria-label={added ? `${product.name} added` : `Add ${product.name} to order`}
          >
            {added ? <Check size={16} /> : <Plus size={16} />}
            {added ? 'Added' : 'Add to order'}
          </button>
        </div>
      </div>
    </article>
  );
};

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { z } from 'zod';
import { getProduct } from '@/data/products';
import { configKey, sanitizeConfig } from '@/utils/builderRules';
import { priceConfig } from '@/utils/pricing';
import type { BuilderConfig, CartItem } from '@/types';

export const MAX_ITEM_QUANTITY = 20;
export const CUSTOM_BURGER_IMAGE = '/images/burgers/custom.webp';

const configSchema = z.object({
  bunId: z.string(),
  items: z.record(z.string(), z.number().int().min(0).max(20)),
});
const storedItemSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('product'),
    productId: z.string(),
    quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY),
  }),
  z.object({
    kind: z.literal('custom'),
    name: z.string().max(60),
    config: configSchema,
    quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY),
  }),
]);
const storedCartSchema = z.array(storedItemSchema).max(100);

const clampQty = (q: number) => Math.min(MAX_ITEM_QUANTITY, Math.max(1, Math.floor(q)));

export const makeProductItem = (productId: string, quantity = 1): CartItem | null => {
  const product = getProduct(productId);
  if (!product || !product.available) return null;
  return {
    kind: 'product',
    key: `product|${productId}`,
    productId,
    name: product.name,
    image: product.image,
    unitPrice: product.salePrice ?? product.price,
    quantity: clampQty(quantity),
  };
};

export const makeCustomItem = (
  config: BuilderConfig,
  quantity = 1,
  name = 'Custom Burger',
): CartItem => {
  const clean = sanitizeConfig(config);
  const { lines, unitPrice } = priceConfig(clean);
  return {
    kind: 'custom',
    key: configKey(clean),
    name,
    image: CUSTOM_BURGER_IMAGE,
    config: clean,
    lines,
    unitPrice,
    quantity: clampQty(quantity),
  };
};

/** Re-validates persisted data against the current catalogue; invalid entries are dropped. */
export const hydrateItems = (raw: unknown): CartItem[] => {
  const parsed = storedCartSchema.safeParse(raw);
  if (!parsed.success) return [];
  const items: CartItem[] = [];
  for (const entry of parsed.data) {
    const item =
      entry.kind === 'product'
        ? makeProductItem(entry.productId, entry.quantity)
        : makeCustomItem(entry.config, entry.quantity, entry.name);
    if (item) mergeInto(items, item);
  }
  return items;
};

const mergeInto = (items: CartItem[], item: CartItem): CartItem[] => {
  const existing = items.find((i) => i.key === item.key);
  if (existing) existing.quantity = clampQty(existing.quantity + item.quantity);
  else items.push(item);
  return items;
};

interface CartState {
  items: CartItem[];
  addProduct: (productId: string, quantity?: number) => CartItem | null;
  addCustom: (config: BuilderConfig, quantity?: number) => CartItem;
  /** Replaces a custom burger being edited; merges if the new config matches another line. */
  replaceCustom: (oldKey: string, config: BuilderConfig, quantity: number) => CartItem;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addProduct: (productId, quantity = 1) => {
        const item = makeProductItem(productId, quantity);
        if (!item) return null;
        set({
          items: mergeInto(
            get().items.map((i) => ({ ...i })),
            item,
          ),
        });
        return item;
      },
      addCustom: (config, quantity = 1) => {
        const item = makeCustomItem(config, quantity);
        set({
          items: mergeInto(
            get().items.map((i) => ({ ...i })),
            item,
          ),
        });
        return item;
      },
      replaceCustom: (oldKey, config, quantity) => {
        const item = makeCustomItem(config, quantity);
        const index = get().items.findIndex((i) => i.key === oldKey);
        const rest = get()
          .items.filter((i) => i.key !== oldKey)
          .map((i) => ({ ...i }));
        const duplicate = rest.find((i) => i.key === item.key);
        if (duplicate) {
          duplicate.quantity = clampQty(duplicate.quantity + item.quantity);
          set({ items: rest });
        } else {
          rest.splice(index < 0 ? rest.length : index, 0, item);
          set({ items: rest });
        }
        return item;
      },
      setQuantity: (key, quantity) => {
        if (quantity < 1) {
          get().remove(key);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.key === key ? { ...i, quantity: clampQty(quantity) } : i,
          ),
        });
      },
      remove: (key) => set({ items: get().items.filter((i) => i.key !== key) }),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'burgello:cart',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Persist only what is needed to rebuild the cart; prices are recomputed on load.
      partialize: (state) => ({
        items: state.items.map((i) =>
          i.kind === 'product'
            ? { kind: 'product', productId: i.productId, quantity: i.quantity }
            : { kind: 'custom', name: i.name, config: i.config, quantity: i.quantity },
        ),
      }),
      merge: (persisted, current) => ({
        ...current,
        items: hydrateItems((persisted as { items?: unknown } | undefined)?.items),
      }),
    },
  ),
);

export const selectItemCount = (s: CartState): number =>
  s.items.reduce((n, i) => n + i.quantity, 0);

import { categoryById, ingredientCategories } from '@/data/categories';
import { getIngredient } from '@/data/ingredients';
import type { BuilderConfig, CartItem, ConfigPrice, Money, PriceLine } from '@/types';

const categoryOrder = new Map(ingredientCategories.map((c, i) => [c.id, i]));

/**
 * Custom Burger Unit Price = bun + Σ(ingredient price × quantity) + meal extras.
 * Unknown or unavailable ingredients are ignored so stale configs never break pricing.
 */
export const priceConfig = (config: BuilderConfig): ConfigPrice => {
  const lines: PriceLine[] = [];
  const bun = getIngredient(config.bunId);
  if (bun) {
    lines.push({
      ingredientId: bun.id,
      name: bun.name,
      category: 'bun',
      quantity: 1,
      unitPrice: bun.price,
      total: bun.price,
    });
  }
  for (const [id, rawQty] of Object.entries(config.items)) {
    const ing = getIngredient(id);
    const quantity = Math.max(0, Math.floor(rawQty));
    if (!ing || !ing.available || quantity === 0 || ing.category === 'bun') continue;
    lines.push({
      ingredientId: id,
      name: ing.name,
      category: ing.category,
      quantity,
      unitPrice: ing.price,
      total: ing.price * quantity,
    });
  }
  lines.sort((a, b) => (categoryOrder.get(a.category) ?? 0) - (categoryOrder.get(b.category) ?? 0));
  const unitPrice = lines.reduce((sum, l) => sum + l.total, 0);
  return { lines, unitPrice };
};

export const lineSubtotal = (unitPrice: Money, quantity: number): Money =>
  unitPrice * Math.max(0, Math.floor(quantity));

export interface CartTotals {
  itemCount: number;
  subtotal: Money;
  /** `null` when the delivery fee is still to be confirmed. */
  delivery: Money | null;
  discount: Money;
  /** Estimated total; excludes delivery when the fee is unknown. */
  total: Money;
}

/** Estimated Order Total = subtotal + delivery − valid discount (never negative). */
export const cartTotals = (
  items: CartItem[],
  deliveryFee: Money | null = 0,
  discount: Money = 0,
): CartTotals => {
  const subtotal = items.reduce((sum, i) => sum + lineSubtotal(i.unitPrice, i.quantity), 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const validDiscount = Math.min(Math.max(0, discount), subtotal);
  const delivery = items.length === 0 ? 0 : deliveryFee;
  const total = Math.max(0, subtotal + (delivery ?? 0) - validDiscount);
  return { itemCount, subtotal, delivery, discount: validDiscount, total };
};

/** Lines grouped by category label for summaries and order messages. */
export const groupLines = (lines: PriceLine[]): { label: string; lines: PriceLine[] }[] => {
  const groups = new Map<string, PriceLine[]>();
  for (const line of lines) {
    const label = categoryById(line.category)?.label ?? line.category;
    groups.set(label, [...(groups.get(label) ?? []), line]);
  }
  return [...groups.entries()].map(([label, ls]) => ({ label, lines: ls }));
};

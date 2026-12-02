import { describe, expect, it } from 'vitest';
import { cartTotals, priceConfig } from '@/utils/pricing';
import { formatMoney, formatMoneyText } from '@/utils/money';
import { ingredients } from '@/data/ingredients';
import type { CartItem } from '@/types';

describe('formatMoney', () => {
  it('formats paisa as taka with grouping', () => {
    expect(formatMoney(8000)).toBe('৳80');
    expect(formatMoney(125000)).toBe('৳1,250');
    expect(formatMoney(12550)).toBe('৳125.50');
    expect(formatMoney(0)).toBe('৳0');
    expect(formatMoneyText(32000)).toBe('BDT 320');
  });
});

describe('priceConfig', () => {
  it('prices the bun alone', () => {
    expect(priceConfig({ bunId: 'bun-sesame', items: {} }).unitPrice).toBe(8000);
  });

  it('sums ingredient price × quantity including meal extras', () => {
    const { unitPrice, lines } = priceConfig({
      bunId: 'bun-sesame',
      items: {
        'patty-beef': 2,
        'cheese-cheddar': 1,
        'veg-lettuce': 1,
        'sauce-signature': 1,
        'extra-fries': 1,
      },
    });
    // 80 + 2×150 + 40 + 15 + 25 + 90
    expect(unitPrice).toBe(8000 + 30000 + 4000 + 1500 + 2500 + 9000);
    expect(lines.find((l) => l.ingredientId === 'patty-beef')?.total).toBe(30000);
    expect(lines[0]?.category).toBe('bun');
  });

  it('ignores unknown ingredients and non-positive quantities', () => {
    expect(
      priceConfig({ bunId: 'bun-sesame', items: { nope: 3, 'patty-beef': 0, 'veg-tomato': -2 } })
        .unitPrice,
    ).toBe(8000);
  });

  it('uses integer minor units only', () => {
    for (const ing of ingredients) expect(Number.isInteger(ing.price)).toBe(true);
  });
});

describe('cartTotals', () => {
  const items: CartItem[] = [
    {
      kind: 'product',
      key: 'a',
      productId: 'burgello-classic',
      name: 'A',
      image: '',
      unitPrice: 32000,
      quantity: 2,
    },
    {
      kind: 'product',
      key: 'b',
      productId: 'side-fries',
      name: 'B',
      image: '',
      unitPrice: 9000,
      quantity: 1,
    },
  ];
  it('computes subtotal, delivery and total', () => {
    expect(cartTotals(items, 6000)).toEqual({
      itemCount: 3,
      subtotal: 73000,
      delivery: 6000,
      discount: 0,
      total: 79000,
    });
  });
  it('keeps delivery null when it is to be confirmed', () => {
    const t = cartTotals(items, null);
    expect(t.delivery).toBeNull();
    expect(t.total).toBe(73000);
  });
  it('clamps discounts and never goes negative', () => {
    expect(cartTotals(items, 0, 999999).total).toBe(0);
    expect(cartTotals(items, 0, -500).discount).toBe(0);
  });
  it('charges no delivery on an empty cart', () => {
    expect(cartTotals([], 6000).total).toBe(0);
  });
});

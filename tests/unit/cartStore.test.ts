import { beforeEach, describe, expect, it } from 'vitest';
import { hydrateItems, useCartStore } from '@/stores/cartStore';
import { cartTotals } from '@/utils/pricing';
import { priceConfig } from '@/utils/pricing';

const reset = () => useCartStore.setState({ items: [] });

describe('cart store', () => {
  beforeEach(() => {
    localStorage.clear();
    reset();
  });

  it('adds and merges products', () => {
    const s = useCartStore.getState();
    s.addProduct('burgello-classic');
    s.addProduct('burgello-classic', 2);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);
  });

  it('rejects unknown products', () => {
    expect(useCartStore.getState().addProduct('ghost')).toBeNull();
  });

  it('keeps different custom burgers separate and merges identical ones', () => {
    const s = useCartStore.getState();
    s.addCustom({ bunId: 'bun-sesame', items: { 'patty-beef': 1 } });
    s.addCustom({ bunId: 'bun-sesame', items: { 'patty-beef': 1 } });
    s.addCustom({ bunId: 'bun-sesame', items: { 'patty-beef': 1, 'cheese-cheddar': 1 } });
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(items[0]?.quantity).toBe(2);
  });

  it('snapshots custom burger lines and prices', () => {
    const config = { bunId: 'bun-brioche', items: { 'patty-chicken': 1, 'sauce-bbq': 1 } };
    const item = useCartStore.getState().addCustom(config, 2);
    expect(item.kind).toBe('custom');
    expect(item.unitPrice).toBe(priceConfig(config).unitPrice);
    if (item.kind === 'custom')
      expect(item.lines.map((l) => l.ingredientId)).toContain('sauce-bbq');
  });

  it('replaces an edited custom burger in place', () => {
    const s = useCartStore.getState();
    s.addProduct('flamezilla');
    const first = s.addCustom({ bunId: 'bun-sesame', items: { 'patty-beef': 1 } });
    s.addProduct('side-fries');
    useCartStore
      .getState()
      .replaceCustom(first.key, { bunId: 'bun-sesame', items: { 'patty-beef': 2 } }, 3);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(3);
    expect(items[1]?.kind).toBe('custom');
    expect(items[1]?.quantity).toBe(3);
  });

  it('updates quantities, removes at zero, and clears', () => {
    const s = useCartStore.getState();
    s.addProduct('flamezilla');
    const key = useCartStore.getState().items[0]!.key;
    s.setQuantity(key, 4);
    expect(useCartStore.getState().items[0]?.quantity).toBe(4);
    s.setQuantity(key, 0);
    expect(useCartStore.getState().items).toHaveLength(0);
    s.addProduct('flamezilla');
    s.clear();
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('cart totals match the sum shown per line', () => {
    const s = useCartStore.getState();
    s.addProduct('burgello-classic', 2);
    s.addCustom({ bunId: 'bun-sesame', items: { 'patty-beef': 1, 'extra-fries': 1 } }, 3);
    const items = useCartStore.getState().items;
    const manual = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    expect(cartTotals(items, 0).subtotal).toBe(manual);
  });

  it('drops invalid persisted data instead of crashing', () => {
    expect(hydrateItems('garbage')).toEqual([]);
    expect(hydrateItems([{ kind: 'product', productId: 'ghost', quantity: 1 }])).toEqual([]);
    expect(hydrateItems([{ kind: 'product', productId: 'flamezilla', quantity: 999 }])).toEqual([]);
    const ok = hydrateItems([
      { kind: 'product', productId: 'flamezilla', quantity: 2 },
      {
        kind: 'custom',
        name: 'Custom Burger',
        config: { bunId: 'bun-sesame', items: { 'patty-beef': 1 } },
        quantity: 1,
      },
    ]);
    expect(ok).toHaveLength(2);
  });

  it('persists only product ids, configs and quantities (no prices or personal data)', () => {
    useCartStore.getState().addProduct('flamezilla');
    const raw = localStorage.getItem('burgello:cart') ?? '';
    expect(raw).toContain('flamezilla');
    expect(raw).not.toContain('unitPrice');
  });
});

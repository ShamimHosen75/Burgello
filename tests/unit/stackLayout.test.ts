import { describe, expect, it } from 'vitest';
import { buildStack } from '@/utils/stackLayout';

describe('buildStack', () => {
  it('always has a bottom bun first and top bun last', () => {
    const { layers } = buildStack({ bunId: 'bun-sesame', items: { 'patty-beef': 1 } });
    expect(layers[0]?.role).toBe('bun-bottom');
    expect(layers.at(-1)?.role).toBe('bun-top');
  });

  it('interleaves cheese on patties and orders groups bottom → top', () => {
    const { layers } = buildStack({
      bunId: 'bun-sesame',
      items: {
        'sauce-signature': 1,
        'cheese-cheddar': 2,
        'patty-beef': 2,
        'veg-lettuce': 1,
        'veg-tomato': 1,
      },
    });
    expect(layers.map((l) => l.ingredientId)).toEqual([
      'bun-sesame',
      'veg-lettuce',
      'patty-beef',
      'cheese-cheddar',
      'patty-beef',
      'cheese-cheddar',
      'veg-tomato',
      'sauce-signature',
      'bun-sesame',
    ]);
  });

  it('expands a double patty into two layers and skips meal extras', () => {
    const { layers } = buildStack({
      bunId: 'bun-sesame',
      items: { 'patty-double-beef': 1, 'extra-fries': 2 },
    });
    expect(layers.filter((l) => l.ingredientId === 'patty-double-beef')).toHaveLength(2);
    expect(layers.some((l) => l.ingredientId === 'extra-fries')).toBe(false);
  });

  it('places layers strictly upward without overlap beyond the soft overlap', () => {
    const { layers, height } = buildStack({
      bunId: 'bun-sesame',
      items: { 'patty-beef': 2, 'cheese-cheddar': 1, 'veg-onion': 1 },
    });
    for (let i = 1; i < layers.length; i += 1) {
      expect(layers[i]!.y).toBeGreaterThan(layers[i - 1]!.y);
      expect(layers[i]!.y).toBeCloseTo(layers[i - 1]!.y + layers[i - 1]!.height - 0.012, 5);
    }
    expect(height).toBeGreaterThan(layers.at(-1)!.y);
  });

  it('keeps stable keys for existing layers when a new one is added', () => {
    const a = buildStack({ bunId: 'bun-sesame', items: { 'patty-beef': 1 } }).layers.map(
      (l) => l.key,
    );
    const b = buildStack({ bunId: 'bun-sesame', items: { 'patty-beef': 2 } }).layers.map(
      (l) => l.key,
    );
    for (const key of a) expect(b).toContain(key);
  });
});

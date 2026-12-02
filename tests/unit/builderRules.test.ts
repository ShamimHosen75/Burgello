import { describe, expect, it } from 'vitest';
import {
  addIngredient,
  canAdd,
  configKey,
  emptyConfig,
  removeIngredient,
  sanitizeConfig,
  setIngredientQuantity,
  stackLayerCount,
  MAX_STACK_LAYERS,
} from '@/utils/builderRules';

describe('builder rules', () => {
  it('starts with the default bun and no filling', () => {
    const c = emptyConfig();
    expect(c.bunId).toBe('bun-sesame');
    expect(c.items).toEqual({});
  });

  it('switches buns instead of stacking them', () => {
    const c = addIngredient(emptyConfig(), 'bun-brioche');
    expect(c.bunId).toBe('bun-brioche');
    expect(c.items['bun-brioche']).toBeUndefined();
  });

  it('supports multiple patties up to the category limit', () => {
    let c = emptyConfig();
    c = addIngredient(c, 'patty-beef');
    c = addIngredient(c, 'patty-beef');
    c = addIngredient(c, 'patty-chicken');
    expect(stackLayerCount(c)).toBe(3);
    expect(canAdd(c, 'patty-beef').ok).toBe(false);
    expect(addIngredient(c, 'patty-veg')).toBe(c);
  });

  it('counts a double patty as two against the limit', () => {
    let c = addIngredient(emptyConfig(), 'patty-double-beef');
    c = addIngredient(c, 'patty-beef');
    expect(canAdd(c, 'patty-beef').ok).toBe(false);
  });

  it('enforces per-ingredient maximums', () => {
    let c = emptyConfig();
    c = addIngredient(c, 'sauce-bbq');
    expect(canAdd(c, 'sauce-bbq')).toEqual({
      ok: false,
      reason: expect.stringContaining('Maximum'),
    });
  });

  it('never allows negative quantities', () => {
    const c = removeIngredient(emptyConfig(), 'patty-beef');
    expect(c.items['patty-beef']).toBeUndefined();
  });

  it('caps the total stack height', () => {
    let c = emptyConfig();
    for (const id of [
      'patty-beef',
      'patty-beef',
      'patty-beef',
      'cheese-cheddar',
      'cheese-cheddar',
      'cheese-cheddar',
      'veg-lettuce',
      'veg-lettuce',
      'veg-tomato',
      'veg-tomato',
      'veg-onion',
      'veg-onion',
      'veg-pickles',
      'veg-pickles',
      'addon-egg',
      'addon-onion-rings',
      'addon-crispy-mushroom',
      'sauce-bbq',
    ]) {
      c = addIngredient(c, id);
    }
    expect(stackLayerCount(c)).toBeLessThanOrEqual(MAX_STACK_LAYERS);
  });

  it('does not count meal extras as burger layers', () => {
    const c = addIngredient(emptyConfig(), 'extra-fries');
    expect(stackLayerCount(c)).toBe(0);
    expect(c.items['extra-fries']).toBe(1);
  });

  it('builds the same key for identical configurations regardless of order', () => {
    const a = { bunId: 'bun-sesame', items: { 'patty-beef': 1, 'veg-tomato': 1 } };
    const b = { bunId: 'bun-sesame', items: { 'veg-tomato': 1, 'patty-beef': 1 } };
    expect(configKey(a)).toBe(configKey(b));
    expect(configKey(a)).not.toBe(configKey({ ...a, bunId: 'bun-brioche' }));
  });

  it('sanitises invalid stored configs', () => {
    const c = sanitizeConfig({ bunId: 'nope', items: { 'patty-beef': 9, ghost: 2 } });
    expect(c.bunId).toBe('bun-sesame');
    expect(c.items).toEqual({ 'patty-beef': 3 });
  });

  it('sets quantities within limits', () => {
    expect(setIngredientQuantity(emptyConfig(), 'veg-tomato', 5).items['veg-tomato']).toBe(2);
  });
});

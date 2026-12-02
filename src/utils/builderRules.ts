import { categoryById } from '@/data/categories';
import { DEFAULT_BUN_ID, getIngredient, ingredients } from '@/data/ingredients';
import type { BuilderConfig, IngredientCategoryId } from '@/types';

/** Hard cap on visible burger layers to prevent impossible towers. */
export const MAX_STACK_LAYERS = 16;

export const emptyConfig = (): BuilderConfig => ({ bunId: DEFAULT_BUN_ID, items: {} });

export const quantityOf = (config: BuilderConfig, id: string): number =>
  id === config.bunId ? 1 : (config.items[id] ?? 0);

/** Weighted units used by a category (Double Beef Patty counts as 2 patties). */
export const categoryUnits = (config: BuilderConfig, category: IngredientCategoryId): number =>
  Object.entries(config.items).reduce((sum, [id, qty]) => {
    const ing = getIngredient(id);
    if (!ing || ing.category !== category) return sum;
    return sum + qty * (ing.limitWeight ?? 1);
  }, 0);

/** Number of physical layers in the burger (excluding buns). */
export const stackLayerCount = (config: BuilderConfig): number =>
  Object.entries(config.items).reduce((sum, [id, qty]) => {
    const ing = getIngredient(id);
    if (!ing || ing.category === 'extra' || ing.visual.kind === 'none') return sum;
    return sum + qty * (ing.visual.count ?? 1);
  }, 0);

export type RuleResult = { ok: true } | { ok: false; reason: string };

export const canAdd = (config: BuilderConfig, id: string): RuleResult => {
  const ing = getIngredient(id);
  if (!ing) return { ok: false, reason: 'Unknown ingredient.' };
  if (!ing.available) return { ok: false, reason: `${ing.name} is currently unavailable.` };
  if (ing.category === 'bun') return { ok: true };
  const category = categoryById(ing.category);
  const current = config.items[id] ?? 0;
  if (current >= ing.maxQuantity) {
    return { ok: false, reason: `Maximum ${ing.maxQuantity} × ${ing.name}.` };
  }
  if (
    category &&
    categoryUnits(config, ing.category) + (ing.limitWeight ?? 1) > category.maxTotal
  ) {
    return { ok: false, reason: `${category.label}: up to ${category.maxTotal} per burger.` };
  }
  if (
    ing.category !== 'extra' &&
    stackLayerCount(config) + (ing.visual.count ?? 1) > MAX_STACK_LAYERS
  ) {
    return { ok: false, reason: 'That burger is tall enough already!' };
  }
  return { ok: true };
};

export const addIngredient = (config: BuilderConfig, id: string): BuilderConfig => {
  const ing = getIngredient(id);
  if (!ing || !canAdd(config, id).ok) return config;
  if (ing.category === 'bun') return { ...config, bunId: id };
  return { ...config, items: { ...config.items, [id]: (config.items[id] ?? 0) + 1 } };
};

export const removeIngredient = (config: BuilderConfig, id: string): BuilderConfig => {
  const current = config.items[id] ?? 0;
  if (current <= 0) return config;
  const items = { ...config.items };
  if (current === 1) delete items[id];
  else items[id] = current - 1;
  return { ...config, items };
};

export const setIngredientQuantity = (
  config: BuilderConfig,
  id: string,
  quantity: number,
): BuilderConfig => {
  let next = config;
  const target = Math.max(0, Math.floor(quantity));
  while ((next.items[id] ?? 0) > target) next = removeIngredient(next, id);
  while ((next.items[id] ?? 0) < target) {
    const added = addIngredient(next, id);
    if (added === next) break;
    next = added;
  }
  return next;
};

/** Drops unknown/unavailable ingredients and clamps quantities (used for stored or edited configs). */
export const sanitizeConfig = (config: BuilderConfig): BuilderConfig => {
  const bun = getIngredient(config.bunId);
  let next: BuilderConfig = {
    bunId: bun && bun.category === 'bun' && bun.available ? bun.id : DEFAULT_BUN_ID,
    items: {},
  };
  for (const ing of ingredients) {
    const qty = config.items[ing.id];
    if (qty && ing.category !== 'bun') next = setIngredientQuantity(next, ing.id, qty);
  }
  return next;
};

/** Stable identity for merging identical custom burgers in the cart. */
export const configKey = (config: BuilderConfig): string => {
  const parts = Object.entries(config.items)
    .filter(([, q]) => q > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, q]) => `${id}:${q}`);
  return `custom|${config.bunId}|${parts.join(',')}`;
};

export const hasFilling = (config: BuilderConfig): boolean => stackLayerCount(config) > 0;

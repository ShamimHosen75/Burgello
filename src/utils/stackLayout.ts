import { getIngredient } from '@/data/ingredients';
import type { BuilderConfig, IngredientVisual, StackGroup } from '@/types';

export interface StackLayer {
  /** Stable key: same ingredient + occurrence keeps its identity across changes. */
  key: string;
  ingredientId: string;
  visual: IngredientVisual;
  role: 'bun-bottom' | 'bun-top' | 'filling';
  /** Bottom edge of the layer in scene units (assembled). */
  y: number;
  height: number;
  /** 0-based position from the bottom. */
  index: number;
}

export interface StackLayout {
  layers: StackLayer[];
  height: number;
}

const groupOrder: StackGroup[] = ['greens', 'protein', 'cheese', 'addon', 'topping', 'sauce'];
const BOTTOM_BUN_RATIO = 0.42;
/** Slight overlap so soft layers sit into each other instead of floating. */
const OVERLAP = 0.012;

interface Unit {
  ingredientId: string;
  visual: IngredientVisual;
  group: StackGroup;
  order: number;
}

/**
 * Builds the bottom → top layer list. Patties and cheese are interleaved so each
 * cheese slice melts on a patty; extra cheese stacks on the last patty.
 */
export const buildStack = (config: BuilderConfig): StackLayout => {
  const bun = getIngredient(config.bunId);
  const bunVisual: IngredientVisual = bun?.visual ?? {
    kind: 'bun',
    bunStyle: 'sesame',
    layerHeight: 0.6,
  };

  const units: Unit[] = [];
  for (const [id, qty] of Object.entries(config.items)) {
    const ing = getIngredient(id);
    if (!ing || !ing.stackGroup || ing.visual.kind === 'none' || qty <= 0) continue;
    const physical = qty * (ing.visual.count ?? 1);
    for (let i = 0; i < physical; i += 1) {
      units.push({
        ingredientId: id,
        visual: { ...ing.visual, count: 1 },
        group: ing.stackGroup,
        order: ing.renderOrder,
      });
    }
  }
  const byGroup = (g: StackGroup) =>
    units
      .filter((u) => u.group === g)
      .sort((a, b) => a.order - b.order || a.ingredientId.localeCompare(b.ingredientId));

  const proteins = byGroup('protein');
  const cheeses = byGroup('cheese');
  const ordered: Unit[] = [...byGroup('greens')];
  if (proteins.length === 0) {
    ordered.push(...cheeses);
  } else {
    proteins.forEach((p, i) => {
      ordered.push(p);
      const isLast = i === proteins.length - 1;
      const slices = isLast ? cheeses.slice(i) : cheeses.slice(i, i + 1);
      ordered.push(...slices);
    });
  }
  for (const g of groupOrder.slice(3)) ordered.push(...byGroup(g));

  const layers: StackLayer[] = [];
  const counts = new Map<string, number>();
  let y = 0;
  const push = (
    ingredientId: string,
    visual: IngredientVisual,
    role: StackLayer['role'],
    height: number,
  ) => {
    const n = counts.get(`${ingredientId}${role}`) ?? 0;
    counts.set(`${ingredientId}${role}`, n + 1);
    layers.push({
      key: `${role === 'filling' ? ingredientId : role}#${n}`,
      ingredientId,
      visual,
      role,
      y,
      height,
      index: layers.length,
    });
    y += height - OVERLAP;
  };

  push(config.bunId, bunVisual, 'bun-bottom', bunVisual.layerHeight * BOTTOM_BUN_RATIO);
  for (const u of ordered) push(u.ingredientId, u.visual, 'filling', u.visual.layerHeight);
  push(config.bunId, bunVisual, 'bun-top', bunVisual.layerHeight);

  return { layers, height: y + OVERLAP };
};

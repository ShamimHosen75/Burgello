# Burger builder guide

The builder (`src/sections/BurgerBuilder.tsx`) lets customers stack a burger in 3D,
see the price update live and add it to the bag. It is driven entirely by data.

## How it works

1. **State** lives in `stores/builderStore.ts`: `config = { bunId, items: { [ingredientId]: qty } }`,
   undo history, quantity, view mode (assembled / exploded / 360), explode amount,
   auto-rotate and, when editing from the bag, the cart item key being edited.
2. **Rules** (`utils/builderRules.ts`) decide whether an ingredient can be added:
   - ingredient must exist and be `available`
   - per-ingredient `maxQuantity`
   - per-category `maxTotal` from `data/categories.ts` (bun 1, patty 3, cheese 3,
     vegetable 8, sauce 3, add-on 5, extras 12). `limitWeight` lets one item count
     as more than one unit (the double patty counts as 2).
   - at most 16 visible stack layers (`MAX_STACK_LAYERS`); side extras don't count.
   - a burger needs at least one filling before it can be added to the bag.
   When a rule blocks an add, the card is dimmed and the reason is shown.
3. **Layout** (`utils/stackLayout.ts`) turns the config into an ordered list of layers:
   bottom bun → greens → patties with cheese interleaved (one slice melts on each
   patty, extra cheese goes on the last) → add-ons → toppings → sauces → top bun.
   Each layer has a stable key (`patty-beef#0`, `patty-beef#1`…), a height and a y offset.
   Side extras (fries, drinks) are priced but not stacked; they appear beside the burger.
4. **Rendering** (`components/three/BurgerStack.tsx`) mounts one group per layer key and
   damps it towards its target every frame. New layers drop in, removed layers lift and
   shrink out, and the explode slider spreads layers apart. The same component is used
   by the hero, the breakdown section and the builder.
5. **Pricing** (`utils/pricing.ts → priceConfig`) returns line items and a total. The
   summary, the floating price badge, the mobile price bar, the bag and the WhatsApp
   message all use it.

## Adding an ingredient

Add an entry to `src/data/ingredients.ts`:

```ts
define({
  id: 'veg-avocado',
  name: 'Avocado',
  category: 'vegetable',          // which tab it appears in
  description: 'Ripe avocado slices.',
  price: 4000,                    // paisa: ৳40.00
  renderOrder: 14,                // tie-breaker within its stack group
  maxQuantity: 2,
  stackGroup: 'topping',          // greens | protein | cheese | addon | topping | sauce
  visual: { kind: 'tomato', layerHeight: 0.08, color: '#7BAA3A' },
}),
```

`visual.kind` picks the procedural mesh in `components/three/IngredientMesh.tsx`. Reusing
an existing kind with a new colour works immediately; a new look needs a new `case`
there (and usually a geometry helper in `geometry.ts`). Then render its card image and
fallback layer:

```bash
npm run dev                       # in one terminal
npm run render:products avocado   # writes public/images/ingredients|layers/veg-avocado.webp
```

(Add a job for it in `scripts/render-products.mjs` first, following the existing ones.)

## Using real 3D models

Each ingredient has `modelPath: null`. To use a licensed GLB:

1. Put the file in `public/models/` and set `modelPath: '/models/avocado.glb'`.
2. In `IngredientMesh.tsx`, when `visual.modelPath` / `modelPath` is set, render it with
   drei's `useGLTF` inside `<Suspense>`, scaled so its base sits at y = 0 and its height
   matches `layerHeight`. The stacking engine needs no changes.
3. Compress models (Draco or Meshopt) and keep each under ~300 kB.

## Edit from the bag

Custom burgers in the bag have an "Edit" action. It loads the saved config into the
builder (`builderStore.load(config, { editingKey })`) and scrolls to the builder; the
add button then reads "Update burger" and replaces that bag item.

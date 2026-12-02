/** All money values are integer minor units (paisa). ৳1 = 100. */
export type Money = number;

export type IngredientCategoryId =
  'bun' | 'patty' | 'cheese' | 'vegetable' | 'sauce' | 'addon' | 'extra';

/** How an ingredient is drawn by the procedural 3D renderer. */
export type VisualKind =
  | 'bun'
  | 'patty'
  | 'cheese'
  | 'lettuce'
  | 'tomato'
  | 'onion'
  | 'pickles'
  | 'jalapeno'
  | 'mushroom'
  | 'sauce'
  | 'egg'
  | 'caramelized-onion'
  | 'onion-rings'
  | 'crispy-mushroom'
  | 'none';

export type BunStyle = 'sesame' | 'brioche' | 'potato' | 'wheat';
export type PattyStyle = 'beef' | 'chicken' | 'spicy-chicken' | 'veg';

/** Stack groups, ordered bottom → top by the stacking engine. */
export type StackGroup = 'greens' | 'protein' | 'cheese' | 'addon' | 'topping' | 'sauce';

export interface IngredientVisual {
  kind: VisualKind;
  /** Height of one layer in scene units (1 unit ≈ bun radius). */
  layerHeight: number;
  /** Base colour (hex). */
  color?: string;
  /** Secondary colour (hex), e.g. flecks, seeds. */
  accent?: string;
  bunStyle?: BunStyle;
  pattyStyle?: PattyStyle;
  /** Number of physical layers one unit represents (Double Beef Patty = 2). */
  count?: number;
}

export type AnimationPreset = 'drop' | 'pop' | 'slide';

export interface Ingredient {
  id: string;
  name: string;
  category: IngredientCategoryId;
  description: string;
  price: Money;
  /** Pre-rendered thumbnail used in cards and the no-WebGL fallback. */
  image: string;
  /** Optional GLB model. `null` → procedural geometry. */
  modelPath: string | null;
  visual: IngredientVisual;
  /** Group used to place the layer in the stack (not used for meal extras). */
  stackGroup?: StackGroup;
  /** Ordering inside its stack group (lower = closer to the bottom). */
  renderOrder: number;
  maxQuantity: number;
  available: boolean;
  animationPreset: AnimationPreset;
  /** Units this ingredient counts for against its category limit (Double patty = 2). */
  limitWeight?: number;
  /** Only verified allergen data belongs here. Empty = not yet verified. */
  allergens: string[];
}

export interface IngredientCategory {
  id: IngredientCategoryId;
  label: string;
  letter: string;
  description: string;
  selection: 'single' | 'multiple';
  required: boolean;
  /** Max combined units across the category (weighted by `limitWeight`). */
  maxTotal: number;
  /** Rendered inside the burger? Meal extras are not. */
  stacked: boolean;
}

export interface BuilderConfig {
  bunId: string;
  /** ingredientId → quantity (excludes the bun). */
  items: Record<string, number>;
}

export interface PriceLine {
  ingredientId: string;
  name: string;
  category: IngredientCategoryId;
  quantity: number;
  unitPrice: Money;
  total: Money;
}

export interface ConfigPrice {
  lines: PriceLine[];
  /** Price of one custom burger including meal extras. */
  unitPrice: Money;
}

export type ProductCategoryId =
  'beef' | 'chicken' | 'smash' | 'premium' | 'combo' | 'sides' | 'beverages';

export interface ProductCategory {
  id: ProductCategoryId;
  label: string;
}

export interface VerifiedRating {
  value: number;
  count: number;
  source: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategoryId;
  tagline: string;
  description: string;
  price: Money;
  salePrice?: Money;
  currency: 'BDT';
  image: string;
  imageAlt: string;
  modelPath: string | null;
  ingredientLabels: string[];
  available: boolean;
  featured: boolean;
  signature: boolean;
  /** Short badge, e.g. "Spicy". Never a fabricated claim like "Best seller". */
  badge?: string;
  /** Verified ratings only; `null` hides the rating row. */
  rating: VerifiedRating | null;
  allergens: string[];
}

export type CartItem =
  | {
      kind: 'product';
      key: string;
      productId: string;
      name: string;
      image: string;
      unitPrice: Money;
      quantity: number;
    }
  | {
      kind: 'custom';
      key: string;
      name: string;
      image: string;
      config: BuilderConfig;
      lines: PriceLine[];
      unitPrice: Money;
      quantity: number;
    };

export interface DeliveryZone {
  id: string;
  name: string;
  /** `null` = to be confirmed by the seller. */
  fee: Money | null;
}

export type PaymentMethod = 'cod';

export interface CheckoutDetails {
  name: string;
  phone: string;
  address: string;
  zoneId: string;
  notes?: string;
  paymentMethod: PaymentMethod;
}

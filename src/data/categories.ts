import type { IngredientCategory, ProductCategory } from '@/types';

export const ingredientCategories: IngredientCategory[] = [
  {
    id: 'bun',
    letter: 'A',
    label: 'Bun',
    description: 'Pick one bun.',
    selection: 'single',
    required: true,
    maxTotal: 1,
    stacked: true,
  },
  {
    id: 'patty',
    letter: 'B',
    label: 'Patty',
    description: 'Up to 3 patties.',
    selection: 'multiple',
    required: false,
    maxTotal: 3,
    stacked: true,
  },
  {
    id: 'cheese',
    letter: 'C',
    label: 'Cheese',
    description: 'Up to 3 slices.',
    selection: 'multiple',
    required: false,
    maxTotal: 3,
    stacked: true,
  },
  {
    id: 'vegetable',
    letter: 'D',
    label: 'Vegetables',
    description: 'Fresh layers, up to 2 of each.',
    selection: 'multiple',
    required: false,
    maxTotal: 8,
    stacked: true,
  },
  {
    id: 'sauce',
    letter: 'E',
    label: 'Sauces',
    description: 'Up to 3 sauces.',
    selection: 'multiple',
    required: false,
    maxTotal: 3,
    stacked: true,
  },
  {
    id: 'addon',
    letter: 'F',
    label: 'Premium add-ons',
    description: 'Make it legendary.',
    selection: 'multiple',
    required: false,
    maxTotal: 5,
    stacked: true,
  },
  {
    id: 'extra',
    letter: 'G',
    label: 'Meal extras',
    description: 'Served on the side.',
    selection: 'multiple',
    required: false,
    maxTotal: 12,
    stacked: false,
  },
];

export const productCategories: ProductCategory[] = [
  { id: 'beef', label: 'Beef Burgers' },
  { id: 'chicken', label: 'Chicken Burgers' },
  { id: 'smash', label: 'Smash Burgers' },
  { id: 'premium', label: 'Premium Burgers' },
  { id: 'combo', label: 'Combo Meals' },
  { id: 'sides', label: 'Sides' },
  { id: 'beverages', label: 'Beverages' },
];

export const categoryById = (id: string): IngredientCategory | undefined =>
  ingredientCategories.find((c) => c.id === id);

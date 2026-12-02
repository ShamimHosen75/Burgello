import type { BuilderConfig } from '@/types';

/** Builder configurations behind each signature burger (used for 3D renders and "Customise"). */
export const recipes: Record<string, BuilderConfig> = {
  'burgello-classic': {
    bunId: 'bun-sesame',
    items: {
      'veg-lettuce': 1,
      'patty-beef': 1,
      'cheese-cheddar': 1,
      'veg-tomato': 1,
      'veg-onion': 1,
      'veg-pickles': 1,
      'sauce-signature': 1,
    },
  },
  flamezilla: {
    bunId: 'bun-brioche',
    items: {
      'veg-lettuce': 1,
      'patty-beef': 1,
      'cheese-pepperjack': 1,
      'veg-jalapeno': 2,
      'veg-onion': 1,
      'sauce-spicy': 1,
    },
  },
  'smoky-bbq-crunch': {
    bunId: 'bun-potato',
    items: {
      'veg-lettuce': 1,
      'patty-chicken': 1,
      'cheese-american': 1,
      'addon-onion-rings': 1,
      'sauce-bbq': 1,
    },
  },
  'truffle-melt': {
    bunId: 'bun-brioche',
    items: {
      'patty-beef': 1,
      'cheese-mozzarella': 2,
      'veg-mushroom': 2,
      'addon-caramelized-onion': 1,
      'sauce-garlic-mayo': 1,
    },
  },
  'royal-stack': {
    bunId: 'bun-sesame',
    items: {
      'veg-lettuce': 1,
      'patty-double-beef': 1,
      'cheese-cheddar': 2,
      'veg-tomato': 1,
      'veg-onion': 1,
      'veg-pickles': 1,
      'sauce-signature': 1,
    },
  },
  'smash-single': {
    bunId: 'bun-potato',
    items: {
      'patty-beef': 1,
      'cheese-american': 1,
      'veg-pickles': 1,
      'veg-onion': 1,
      'sauce-mustard': 1,
      'sauce-ketchup': 1,
    },
  },
  'smash-double': {
    bunId: 'bun-potato',
    items: { 'patty-beef': 2, 'cheese-american': 2, 'veg-pickles': 1, 'sauce-signature': 1 },
  },
  'crispy-chicken-classic': {
    bunId: 'bun-sesame',
    items: { 'veg-lettuce': 1, 'patty-chicken': 1, 'veg-tomato': 1, 'sauce-garlic-mayo': 1 },
  },
  'spicy-chicken-blaze': {
    bunId: 'bun-brioche',
    items: {
      'veg-lettuce': 1,
      'patty-spicy': 1,
      'cheese-pepperjack': 1,
      'veg-jalapeno': 1,
      'sauce-spicy': 1,
    },
  },
  'garden-veg': {
    bunId: 'bun-wheat',
    items: {
      'veg-lettuce': 1,
      'patty-veg': 1,
      'cheese-mozzarella': 1,
      'veg-tomato': 1,
      'veg-onion': 1,
      'sauce-garlic-mayo': 1,
    },
  },
  /** Used by the hero and the ingredient breakdown. */
  showcase: {
    bunId: 'bun-sesame',
    items: {
      'veg-lettuce': 1,
      'patty-beef': 2,
      'cheese-cheddar': 2,
      'veg-tomato': 1,
      'veg-onion': 1,
      'veg-pickles': 1,
      'sauce-signature': 1,
    },
  },
};

import { createSeedRecord, buildSeedId } from './utils';

export const cocktailsSeed = [
  createSeedRecord({
    id: buildSeedId('cocktail', 'Solana Beach'),
    type: 'cocktail',
    name: 'Solana Beach',
    category: 'House Cocktail',
    price: 18,
    imageFilename: null,
    imageStatus: 'missing',
    tags: ['house', 'citrus']
  }),
  createSeedRecord({
    id: buildSeedId('cocktail', 'Classic Margarita'),
    type: 'cocktail',
    name: 'Classic Margarita',
    category: 'Classic',
    price: 16,
    imageFilename: 'classic-margarita.png',
    imageStatus: 'matched',
    tags: ['tequila', 'lime']
  })
];

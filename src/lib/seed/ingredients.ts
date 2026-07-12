import { createSeedRecord, buildSeedId } from './utils';

export const ingredientsSeed = [
  createSeedRecord({
    id: buildSeedId('ingredient', 'Orgeat Syrup'),
    type: 'ingredient',
    name: 'Orgeat Syrup',
    category: 'Mixer',
    price: 0,
    imageFilename: null,
    imageStatus: 'missing',
    tags: ['syrup', 'cocktail']
  })
];

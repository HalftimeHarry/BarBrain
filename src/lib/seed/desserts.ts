import { createSeedRecord, buildSeedId } from './utils';

export const dessertsSeed = [
  createSeedRecord({
    id: buildSeedId('dessert', 'Chocolate Cake'),
    type: 'dessert',
    name: 'Chocolate Cake',
    category: 'Dessert',
    price: 11,
    imageFilename: null,
    imageStatus: 'missing',
    tags: ['sweet', 'house']
  })
];

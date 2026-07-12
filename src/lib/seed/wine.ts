import { createSeedRecord, buildSeedId } from './utils';

export const wineSeed = [
  createSeedRecord({
    id: buildSeedId('wine', 'Chardonnay House'),
    type: 'wine',
    name: 'Chardonnay House',
    category: 'White',
    price: 12,
    imageFilename: null,
    imageStatus: 'missing',
    tags: ['white', 'glass']
  })
];

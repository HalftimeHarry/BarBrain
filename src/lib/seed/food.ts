import { createSeedRecord, buildSeedId } from './utils';

export const foodSeed = [
  createSeedRecord({
    id: buildSeedId('food', 'Truffle Fries'),
    type: 'food',
    name: 'Truffle Fries',
    category: 'Appetizer',
    price: 14,
    imageFilename: 'truffle-fries.png',
    imageStatus: 'matched',
    tags: ['savory', 'shareable']
  })
];

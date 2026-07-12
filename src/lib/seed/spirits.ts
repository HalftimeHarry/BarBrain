import { createSeedRecord, buildSeedId } from './utils';

export const spiritsSeed = [
  createSeedRecord({
    id: buildSeedId('spirit', 'Don Fulano Imperial Extra Añejo'),
    type: 'spirit',
    name: 'Don Fulano Imperial Extra Añejo',
    category: 'Tequila',
    subcategory: 'Extra Añejo',
    price: 48,
    imageFilename: null,
    imageStatus: 'missing',
    tags: ['tequila', 'premium']
  }),
  createSeedRecord({
    id: buildSeedId('spirit', 'Buffalo Trace'),
    type: 'spirit',
    name: 'Buffalo Trace',
    category: 'Bourbon',
    price: 35,
    imageFilename: 'buffalo-trace.png',
    imageStatus: 'matched',
    tags: ['bourbon', 'kentucky']
  }),
  createSeedRecord({
    id: buildSeedId('spirit', 'Beefeater'),
    type: 'spirit',
    name: 'Beefeater',
    category: 'Gin',
    price: 28,
    imageFilename: 'beefeater.png',
    imageStatus: 'matched',
    tags: ['gin', 'london']
  })
];

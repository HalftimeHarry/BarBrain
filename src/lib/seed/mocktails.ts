import { createSeedRecord, buildSeedId } from './utils';

export const mocktailsSeed = [
  createSeedRecord({
    id: buildSeedId('mocktail', 'Zero Proof Spritz'),
    type: 'mocktail',
    name: 'Zero Proof Spritz',
    category: 'Non-Alcoholic',
    price: 13,
    imageFilename: null,
    imageStatus: 'missing',
    tags: ['na', 'spritz']
  })
];

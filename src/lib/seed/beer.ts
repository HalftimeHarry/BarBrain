import { createSeedRecord, buildSeedId } from './utils';

export const beerSeed = [
  createSeedRecord({
    id: buildSeedId('beer', 'Lagunitas IPA'),
    type: 'beer',
    name: 'Lagunitas IPA',
    category: 'IPA',
    price: 9,
    imageFilename: 'lagunitas-ipa.png',
    imageStatus: 'matched',
    tags: ['ipa', 'draft']
  })
];

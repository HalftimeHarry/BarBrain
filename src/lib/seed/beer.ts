import { createSeedRecord, buildSeedId } from './utils';

type BeerSeedRow = {
  name: string;
  price: number;
  category: string;
  tags: string[];
  notes?: string;
};

const beerRows: BeerSeedRow[] = [
  { name: 'ATHLETIC BREWING', price: 8, category: 'Non-Alcoholic Beer', tags: ['beer', 'na'], notes: '1 ingredient' },
  { name: 'GUINESS', price: 8, category: 'Stout', tags: ['beer'] },
  { name: 'MODELO', price: 47, category: 'Lager', tags: ['beer'] },
  { name: 'PACIFICO', price: 7, category: 'Lager', tags: ['beer'] },
  { name: 'PERONI', price: 7, category: 'Lager', tags: ['beer'] },
  { name: 'MILLER HIGH LIFE', price: 6, category: 'Lager', tags: ['beer'] },
  { name: 'PIZZA PORT', price: 9, category: 'Brewery', tags: ['beer'] },
  { name: 'SOCIETE BREWING', price: 8, category: 'Brewery', tags: ['beer'] },
  { name: 'FALL BREWING', price: 9, category: 'Brewery', tags: ['beer'] },
  { name: 'THORN STREET BARRIO', price: 8, category: 'Brewery', tags: ['beer'] },
  { name: 'HARLAND BREWING', price: 9, category: 'Brewery', tags: ['beer'] },
  { name: 'ENEGREN BREWING', price: 9, category: 'Brewery', tags: ['beer'] }
] as const;

export const beerSeed = beerRows.map((record) =>
  createSeedRecord({
    id: buildSeedId('beer', record.name),
    type: 'beer',
    name: record.name,
    category: record.category,
    price: record.price,
    tags: record.tags,
    notes: record.notes
  })
);

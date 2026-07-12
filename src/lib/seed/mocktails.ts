import { createSeedRecord, buildSeedId } from './utils';

type MocktailSeedRow = {
  name: string;
  price: number;
  category: string;
  tags: string[];
  notes?: string;
};

const mocktailRows: MocktailSeedRow[] = [
  { name: 'False Promise', price: 15, category: 'Non-Alcoholic', tags: ['na', 'ingredients-4'] },
  { name: 'Clean Sheet', price: 15, category: 'Non-Alcoholic', tags: ['na', 'ingredients-4'] }
] as const;

export const mocktailsSeed = mocktailRows.map((record) =>
  createSeedRecord({
    id: buildSeedId('mocktail', record.name),
    type: 'mocktail',
    name: record.name,
    category: record.category,
    price: record.price,
    tags: record.tags,
    notes: record.notes
  })
);

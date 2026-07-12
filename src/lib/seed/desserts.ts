import { createSeedRecord, buildSeedId } from './utils';

type DessertSeedRow = {
  name: string;
  price: number;
  category: string;
  tags: string[];
  notes?: string;
};

const dessertRows: DessertSeedRow[] = [
  {
    name: 'EXOTIC',
    price: 17,
    category: 'Dessert',
    tags: ['dessert', 'ingredients-1'],
    notes: 'Mint and basil sponge cake with lemon curd and pistachio foam'
  },
  {
    name: 'FLOURLESS CHOCOLATE CAKE (GF)',
    price: 18,
    category: 'Dessert',
    tags: ['dessert', 'gluten-free', 'ingredients-1'],
    notes: 'Raspberry sauce and vanilla ice cream'
  }
] as const;

export const dessertsSeed = dessertRows.map((record) =>
  createSeedRecord({
    id: buildSeedId('dessert', record.name),
    type: 'dessert',
    name: record.name,
    category: record.category,
    price: record.price,
    tags: record.tags,
    notes: record.notes
  })
);

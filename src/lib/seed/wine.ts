import { createSeedRecord, buildSeedId } from './utils';

type WineSeedRow = {
  name: string;
  price: number;
  category: string;
  tags: string[];
  notes?: string;
};

const wineRows: WineSeedRow[] = [
  {
    name: 'BONTERRA 2023 Merlot – Mendocino, CA',
    price: 17,
    category: 'Merlot',
    tags: ['wine', 'glass-17', 'bottle-56'],
    notes: 'Mendocino, CA'
  },
  {
    name: 'J.LOHR 2022 Cabernet Sauvignon – Paso Robles, CA',
    price: 21,
    category: 'Cabernet Sauvignon',
    tags: ['wine', 'glass-21', 'bottle-84'],
    notes: 'Paso Robles, CA'
  },
  {
    name: 'DAOU VINEYARDS 2023 Cabernet Sauvignon – Paso Robles, CA',
    price: 18,
    category: 'Cabernet Sauvignon',
    tags: ['wine', 'glass-18', 'bottle-68'],
    notes: 'Paso Robles, CA'
  },
  {
    name: 'Z. ALEXANDER BROWN 2024 Pinot Noir – CA',
    price: 17,
    category: 'Pinot Noir',
    tags: ['wine', 'glass-17', 'bottle-56'],
    notes: 'CA'
  },
  {
    name: 'EROICA 2024 Riesling – WA',
    price: 15,
    category: 'Riesling',
    tags: ['wine', 'glass-15', 'bottle-56'],
    notes: 'WA'
  },
  {
    name: 'MASO CANALI 2024 Pinot Grigio – Tentino, Italy',
    price: 16,
    category: 'Pinot Grigio',
    tags: ['wine', 'glass-16', 'bottle-60'],
    notes: 'Tentino, Italy'
  },
  {
    name: 'BRANCOTT 2023 Sauvignon Blanc – Marlborough, NZ',
    price: 16,
    category: 'Sauvignon Blanc',
    tags: ['wine', 'glass-16', 'bottle-56'],
    notes: 'Marlborough, NZ'
  },
  {
    name: 'J.LOHR 2023 Chardonnay – Monterey, CA',
    price: 18,
    category: 'Chardonnay',
    tags: ['wine', 'glass-18', 'bottle-68'],
    notes: 'Monterey, CA'
  },
  {
    name: 'COURTAGE 20XX French Sparkling Cuvee',
    price: 24,
    category: 'Sparkling',
    tags: ['wine', 'glass-24', 'bottle-96'],
    notes: 'French Sparkling Cuvee'
  },
  {
    name: 'DAOU ROSE 2025 Dry Rosé',
    price: 16,
    category: 'Rosé',
    tags: ['wine', 'glass-16', 'bottle-56'],
    notes: 'Dry Rosé'
  },
  {
    name: 'ZARDETTO ROSE Prosecco',
    price: 24,
    category: 'Sparkling',
    tags: ['wine', 'glass-24', 'bottle-50'],
    notes: 'Prosecco'
  },
  {
    name: 'ZARDETTO BRUT',
    price: 24,
    category: 'Sparkling',
    tags: ['wine', 'glass-24', 'bottle-50'],
    notes: 'Brut'
  }
] as const;

export const wineSeed = wineRows.map((record) =>
  createSeedRecord({
    id: buildSeedId('wine', record.name),
    type: 'wine',
    name: record.name,
    category: record.category,
    price: record.price,
    tags: record.tags,
    notes: record.notes
  })
);

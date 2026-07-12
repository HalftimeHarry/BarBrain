import {
  beerSeed,
  cocktailsSeed,
  dessertsSeed,
  foodSeed,
  ingredientsSeed,
  mocktailsSeed,
  spiritsSeed,
  summarizeSeedRecords,
  type SeedCategory,
  type SeedRecord,
  wineSeed
} from '../src/lib/seed';
import { loadCategorySeed } from './seed-csv';

const category = process.argv[2] as SeedCategory | undefined;

if (!category) {
  console.error('Usage: npm run seed:category -- <category>');
  process.exit(1);
}

const builtInSeedsByCategory: Record<SeedCategory, SeedRecord[]> = {
  spirits: spiritsSeed,
  cocktails: cocktailsSeed,
  beer: beerSeed,
  wine: wineSeed,
  food: foodSeed,
  desserts: dessertsSeed,
  mocktails: mocktailsSeed,
  ingredients: ingredientsSeed
};

const builtInRecords = builtInSeedsByCategory[category];

if (!builtInRecords) {
  console.error(`Unknown category: ${category}`);
  process.exit(1);
}

const { source, records } = loadCategorySeed(category, builtInRecords);

console.log(JSON.stringify({ ok: true, category, source, ...summarizeSeedRecords(records), records }, null, 2));

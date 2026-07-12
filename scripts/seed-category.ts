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

const category = process.argv[2] as SeedCategory | undefined;

if (!category) {
  console.error('Usage: npm run seed:category -- <category>');
  process.exit(1);
}

const seedsByCategory: Record<SeedCategory, SeedRecord[]> = {
  spirits: spiritsSeed,
  cocktails: cocktailsSeed,
  beer: beerSeed,
  wine: wineSeed,
  food: foodSeed,
  desserts: dessertsSeed,
  mocktails: mocktailsSeed,
  ingredients: ingredientsSeed
};

const records = seedsByCategory[category];

if (!records) {
  console.error(`Unknown category: ${category}`);
  process.exit(1);
}

console.log(JSON.stringify({ ok: true, category, ...summarizeSeedRecords(records), records }, null, 2));

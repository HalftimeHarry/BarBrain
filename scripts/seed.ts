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

const report = Object.entries(seedsByCategory).map(([category, records]) => ({
  category,
  ...summarizeSeedRecords(records)
}));

console.log(JSON.stringify({ ok: true, report }, null, 2));

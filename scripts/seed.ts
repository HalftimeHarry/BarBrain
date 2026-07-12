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

const report = (Object.entries(builtInSeedsByCategory) as Array<[SeedCategory, SeedRecord[]]>).map(([category, builtInRecords]) => {
  const { source, records } = loadCategorySeed(category, builtInRecords);

  return {
    category,
    source,
    ...summarizeSeedRecords(records)
  };
});

console.log(JSON.stringify({ ok: true, report }, null, 2));

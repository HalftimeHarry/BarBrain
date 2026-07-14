export type FoodImageLookupInput = {
  id: string;
  name: string;
};

const imageExtensions = ['png', 'jpg'] as const;

const foodImageAliases: Record<string, string> = {
  'food-house-bread': 'food-house-bread-v',
  'house-bread': 'house-bread-v',
  'food-mezze-board': 'food-mezze-board-vg',
  'mezze-board': 'mezze-board-vg',
  'food-shareables': 'food-cheese-and-charcuterie-board',
  shareables: 'cheese-and-charcuterie-board',
  'food-salads': 'food-wedge-salad',
  salads: 'wedge-salad',
  'food-entrees': 'food-the-guild-burger',
  entrees: 'the-guild-burger',
  'food-mac-and-cheese': 'food-grilled-cheese-v',
  'mac-and-cheese': 'grilled-cheese-v',
  'food-grilled-cheese': 'food-grilled-cheese-v',
  'grilled-cheese': 'grilled-cheese-v',
  'food-garlic-shrimp': 'food-chicken-tenders',
  'garlic-shrimp': 'chicken-tenders',
  'food-cavatappi-pasta': 'food-grilled-cheese-v',
  'cavatappi-pasta': 'grilled-cheese-v',
  'food-salmon-orzo': 'food-the-guild-burger',
  'salmon-orzo': 'the-guild-burger',
  'food-steak-frites': 'food-grilled-double-lamb-chop',
  'steak-frites': 'grilled-double-lamb-chop',
  'food-mushroom-risotto': 'food-grilled-cheese-v',
  'mushroom-risotto': 'grilled-cheese-v',
  'food-truffle-fries': 'food-fried-spanish-sausage',
  'truffle-fries': 'fried-spanish-sausage',
  'food-patatas-bravas': 'food-fried-spanish-sausage',
  'patatas-bravas': 'fried-spanish-sausage',
  'food-beef-tartare': 'food-cheese-and-charcuterie-board',
  'beef-tartare': 'cheese-and-charcuterie-board',
  'food-blinis': 'food-mezze-board-vg',
  blinis: 'mezze-board-vg'
};

function normalizeImageKey(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function candidatePathsFromBase(base: string) {
  const normalized = normalizeImageKey(base);
  if (!normalized) return [];

  const alias = foodImageAliases[normalized];
  const candidateKeys = alias ? [alias, normalized] : [normalized];

  return candidateKeys.flatMap((candidateKey) =>
    imageExtensions.map((extension) => `/images/food/${candidateKey}.${extension}`)
  );
}

export function buildFoodImageCandidates(input: FoodImageLookupInput) {
  const idKey = normalizeImageKey(input.id);
  const nameKey = normalizeImageKey(input.name);
  return [...new Set([...candidatePathsFromBase(idKey), ...candidatePathsFromBase(nameKey)])];
}

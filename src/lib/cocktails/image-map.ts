export type CocktailImageLookupInput = {
  id: string;
  name: string;
};

const imageExtensions = ['png', 'jpg'] as const;

const cocktailImageAliases: Record<string, string> = {
  'classic-favorites': 'dry-martini',
  'classic-american-bar-favorites': 'dry-martini',
  'guild-cocktails': 'improved-margarita-cocktail',
  'the-guild-bar-cocktails': 'improved-margarita-cocktail',
  'pick-me-ups': 'clean-sheet',
  'zero-proof': 'clean-sheet',
  'manhattan-old-formula-2': 'cocktail-manhattan-cocktail-old-formula-2',
  'manhattan-cocktail-old-formula-2': 'cocktail-manhattan-cocktail-old-formula-2',
  'gin-fizz': 'dry-martini',
  'sazerac': 'old-fashioned-whiskey-cocktail',
  'bijou': 'dry-martini',
  'negroni': 'dry-martini',
  'french-75': 'dry-martini',
  'vesper': 'dry-martini'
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

  const alias = cocktailImageAliases[normalized];
  const prefixedKey = `cocktail-${normalized}`;
  const candidateKeys = alias ? [alias, prefixedKey, normalized] : [prefixedKey, normalized];

  return candidateKeys.flatMap((candidateKey) =>
    imageExtensions.map((extension) => `/images/cocktails/${candidateKey}.${extension}`)
  );
}

export function buildCocktailImageCandidates(input: CocktailImageLookupInput) {
  const idKey = normalizeImageKey(input.id);
  const nameKey = normalizeImageKey(input.name);
  return [...new Set([...candidatePathsFromBase(idKey), ...candidatePathsFromBase(nameKey)])];
}

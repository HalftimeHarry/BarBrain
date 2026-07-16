export type CocktailImageLookupInput = {
  id: string;
  name: string;
};

const imageExtensions = ['png', 'jpg'] as const;

const knownCocktailImageKeys = new Set([
  'bloody-bull',
  'clean-sheet',
  'double-take',
  'dry-martini',
  'espresso-martini',
  'false-promise',
  'improved-margarita-cocktail',
  'manhattan-cocktail-old-formula-2',
  'old-fashioned-whiskey-cocktail',
  'the-guild-daiquiri',
  'cocktail-bloody-bull',
  'cocktail-clean-sheet',
  'cocktail-double-take',
  'cocktail-dry-martini',
  'cocktail-espresso-martini',
  'cocktail-false-promise',
  'cocktail-improved-margarita-cocktail',
  'cocktail-manhattan-cocktail-old-formula-2',
  'cocktail-old-fashioned-whiskey-cocktail',
  'cocktail-the-guild-daiquiri'
]);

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
  if (isLikelyPocketBaseId(normalized)) return [];

  const alias = cocktailImageAliases[normalized];
  const candidateKeys = alias ? [alias] : [`cocktail-${normalized}`, normalized];

  const knownCandidateKeys = candidateKeys.filter((candidateKey) => knownCocktailImageKeys.has(candidateKey));
  if (knownCandidateKeys.length === 0) return [];

  return knownCandidateKeys.flatMap((candidateKey) =>
    imageExtensions.map((extension) => `/images/cocktails/${candidateKey}.${extension}`)
  );
}

function isLikelyPocketBaseId(value: string) {
  return /^[a-z0-9]{15}$/.test(value);
}

export function buildCocktailImageCandidates(input: CocktailImageLookupInput) {
  const idKey = normalizeImageKey(input.id);
  const nameKey = normalizeImageKey(input.name);
  const idCandidates = idKey && !isLikelyPocketBaseId(idKey) ? candidatePathsFromBase(idKey) : [];
  const nameCandidates = nameKey && !isLikelyPocketBaseId(nameKey) ? candidatePathsFromBase(nameKey) : [];
  return [...new Set([...nameCandidates, ...idCandidates])];
}

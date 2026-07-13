export type BeerImageLookupInput = {
  id: string;
  name: string;
};

const imageExtensions = ['jpg'] as const;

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
  return imageExtensions.map((extension) => `/images/beer/${normalized}.${extension}`);
}

export function buildBeerImageCandidates(input: BeerImageLookupInput) {
  const idKey = normalizeImageKey(input.id);
  const nameKey = normalizeImageKey(input.name);
  return [...new Set([...candidatePathsFromBase(idKey), ...candidatePathsFromBase(nameKey)])];
}

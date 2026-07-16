export type WineImageLookupInput = {
  id: string;
  name: string;
};

const imageExtensions = ['jpg', 'jpeg', 'png', 'webp'] as const;

const knownWineImageKeys = new Set([
  'wine-bonterra-2023-merlot-mendocino-ca',
  'wine-brancott-2023-sauvignon-blanc-marlborough-nz',
  'wine-courtage-20xx-french-sparkling-cuvee',
  'wine-daou-rose-2025-dry-rose',
  'wine-daou-vineyards-2023-cabernet-sauvignon-paso-robles-ca',
  'wine-eroica-2024-riesling-wa',
  'wine-j-lohr-2022-cabernet-sauvignon-paso-robles-ca',
  'wine-j-lohr-2023-chardonnay-monterey-ca',
  'wine-maso-canali-2024-pinot-grigio-tentino-italy',
  'wine-z-alexander-brown-2024-pinot-noir-ca',
  'wine-zardetto-brut',
  'wine-zardetto-rose-prosecco'
]);

// Add explicit overrides here when imported filenames differ from seed IDs.
const imageOverridesById: Record<string, string> = {};

// Add normalized name overrides when IDs are not stable.
const imageOverridesByName: Record<string, string> = {};

function normalizeImageKey(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function filePathFromName(fileName: string) {
  if (fileName.startsWith('/')) return fileName;
  return `/images/wine/${fileName}`;
}

function candidatePathsFromBase(base: string) {
  const normalized = normalizeImageKey(base);
  if (!normalized) return [];
  if (/^[a-z0-9]{15}$/.test(normalized)) return [];

  const candidateKeys = [
    normalized,
    `wine-${normalized}`
  ].filter((candidateKey) => knownWineImageKeys.has(candidateKey));
  if (candidateKeys.length === 0) return [];

  return candidateKeys.flatMap((candidateKey) => imageExtensions.map((extension) => `/images/wine/${candidateKey}.${extension}`));
}

export function buildWineImageCandidates(input: WineImageLookupInput) {
  const idKey = normalizeImageKey(input.id);
  const nameKey = normalizeImageKey(input.name);

  const candidates = [
    ...(idKey && !/^[a-z0-9]{15}$/.test(idKey) ? candidatePathsFromBase(idKey) : []),
    ...(imageOverridesById[idKey] ? [filePathFromName(imageOverridesById[idKey])] : []),
    ...(imageOverridesByName[nameKey] ? [filePathFromName(imageOverridesByName[nameKey])] : []),
    ...(nameKey && !/^[a-z0-9]{15}$/.test(nameKey) ? candidatePathsFromBase(nameKey) : [])
  ];

  return [...new Set(candidates)];
}

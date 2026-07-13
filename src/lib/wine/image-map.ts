export type WineImageLookupInput = {
  id: string;
  name: string;
};

const imageExtensions = ['jpg', 'jpeg', 'png', 'webp'] as const;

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
  return imageExtensions.map((extension) => `/images/wine/${normalized}.${extension}`);
}

export function buildWineImageCandidates(input: WineImageLookupInput) {
  const idKey = normalizeImageKey(input.id);
  const nameKey = normalizeImageKey(input.name);

  const candidates = [
    ...candidatePathsFromBase(idKey),
    ...(imageOverridesById[idKey] ? [filePathFromName(imageOverridesById[idKey])] : []),
    ...(imageOverridesByName[nameKey] ? [filePathFromName(imageOverridesByName[nameKey])] : []),
    ...candidatePathsFromBase(nameKey)
  ];

  return [...new Set(candidates)];
}

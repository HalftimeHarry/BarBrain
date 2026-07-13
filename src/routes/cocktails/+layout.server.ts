import type { LayoutServerLoad } from './$types';
import { createPocketBaseClient } from '$lib/server/pocketbase';

type CocktailRecord = Record<string, unknown> & {
  id?: string;
  image?: string | string[];
};

export type CocktailDbView = {
  id: string;
  slug: string;
  name: string;
  category: string;
  imageUrl: string;
};

function firstImageFilename(value: unknown) {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    const first = value.find((entry) => typeof entry === 'string' && entry.trim());
    return typeof first === 'string' ? first.trim() : '';
  }
  return '';
}

function toCocktailDbView(record: CocktailRecord, resolveFileUrl: (item: CocktailRecord, filename: string) => string): CocktailDbView {
  const imageFieldFilename = firstImageFilename(record.image);
  const imageUrl = imageFieldFilename ? resolveFileUrl(record, imageFieldFilename) : '';

  return {
    id: String(record.id ?? ''),
    slug: String(record.slug ?? ''),
    name: String(record.name ?? ''),
    category: String(record.category ?? ''),
    imageUrl
  };
}

export const load: LayoutServerLoad = async () => {
  try {
    const pb = await createPocketBaseClient();
    const records = (await pb.collection('cocktails').getFullList({ sort: 'category,name' })) as CocktailRecord[];
    const cocktailsFromDb = records.map((record) => toCocktailDbView(record, (item, filename) => pb.files.getURL(item, filename)));

    return {
      cocktailsFromDb,
      loadError: ''
    };
  } catch (error) {
    return {
      cocktailsFromDb: [] as CocktailDbView[],
      loadError: error instanceof Error ? error.message : 'Unable to load cocktail records.'
    };
  }
};

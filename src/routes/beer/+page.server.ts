import type { PageServerLoad } from './$types';
import { createPocketBaseClient } from '$lib/server/pocketbase';

type BeerRecord = Record<string, unknown> & {
  id?: string;
  image?: string | string[];
};

export type BeerDbView = {
  id: string;
  slug: string;
  name: string;
  brewery: string;
  style: string;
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

function toBeerDbView(record: BeerRecord, resolveFileUrl: (item: BeerRecord, filename: string) => string): BeerDbView {
  const imageFieldFilename = firstImageFilename(record.image);
  const imageUrl = imageFieldFilename ? resolveFileUrl(record, imageFieldFilename) : '';

  return {
    id: String(record.id ?? ''),
    slug: String(record.slug ?? ''),
    name: String(record.name ?? ''),
    brewery: String(record.brewery ?? ''),
    style: String(record.style ?? ''),
    imageUrl
  };
}

export const load: PageServerLoad = async () => {
  try {
    const pb = await createPocketBaseClient();
    const records = (await pb.collection('beer').getFullList({ sort: 'name' })) as BeerRecord[];
    const beerFromDb = records.map((record) => toBeerDbView(record, (item, filename) => pb.files.getURL(item, filename)));

    return {
      beerFromDb,
      loadError: ''
    };
  } catch (error) {
    return {
      beerFromDb: [] as BeerDbView[],
      loadError: error instanceof Error ? error.message : 'Unable to load beer records.'
    };
  }
};

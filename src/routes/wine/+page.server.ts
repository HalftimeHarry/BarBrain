import type { PageServerLoad } from './$types';
import { createPocketBaseClient } from '$lib/server/pocketbase';

type WineRecord = Record<string, unknown> & {
  id?: string;
  image?: string | string[];
};

export type WineDbView = {
  id: string;
  slug: string;
  name: string;
  producer: string;
  varietal: string;
  region: string;
  vintage: number | null;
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

function toWineDbView(record: WineRecord, resolveFileUrl: (item: WineRecord, filename: string) => string): WineDbView {
  const imageFieldFilename = firstImageFilename(record.image);
  const imageUrl = imageFieldFilename ? resolveFileUrl(record, imageFieldFilename) : '';

  return {
    id: String(record.id ?? ''),
    slug: String(record.slug ?? ''),
    name: String(record.name ?? ''),
    producer: String(record.producer ?? ''),
    varietal: String(record.varietal ?? ''),
    region: String(record.region ?? ''),
    vintage: typeof record.vintage === 'number' ? record.vintage : null,
    imageUrl
  };
}

export const load: PageServerLoad = async ({ url }) => {
  try {
    const pb = await createPocketBaseClient();
    const records = (await pb.collection('wine').getFullList({ sort: 'name' })) as WineRecord[];
    const wineFromDb = records.map((record) => toWineDbView(record, (item, filename) => pb.files.getURL(item, filename)));

    return {
      wineFromDb,
      loadError: ''
    };
  } catch (error) {
    return {
      wineFromDb: [] as WineDbView[],
      loadError: error instanceof Error ? error.message : 'Unable to load wine records.'
    };
  }
};

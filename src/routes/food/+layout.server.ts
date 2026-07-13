import type { LayoutServerLoad } from './$types';
import { createPocketBaseClient } from '$lib/server/pocketbase';

type FoodRecord = Record<string, unknown> & {
  id?: string;
  image?: string | string[];
};

export type FoodDbView = {
  id: string;
  slug: string;
  name: string;
  course: string;
  notes: string;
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

function toFoodDbView(record: FoodRecord, resolveFileUrl: (item: FoodRecord, filename: string) => string): FoodDbView {
  const imageFieldFilename = firstImageFilename(record.image);
  const imageUrl = imageFieldFilename ? resolveFileUrl(record, imageFieldFilename) : '';

  return {
    id: String(record.id ?? ''),
    slug: String(record.slug ?? ''),
    name: String(record.name ?? ''),
    course: String(record.course ?? ''),
    notes: String(record.notes ?? ''),
    imageUrl
  };
}

export const load: LayoutServerLoad = async () => {
  try {
    const pb = await createPocketBaseClient();
    const records = (await pb.collection('food').getFullList({ sort: 'course,name' })) as FoodRecord[];
    const foodFromDb = records.map((record) => toFoodDbView(record, (item, filename) => pb.files.getURL(item, filename)));

    return {
      foodFromDb,
      loadError: ''
    };
  } catch (error) {
    return {
      foodFromDb: [] as FoodDbView[],
      loadError: error instanceof Error ? error.message : 'Unable to load food records.'
    };
  }
};

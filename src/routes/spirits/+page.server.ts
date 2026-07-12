import type { PageServerLoad } from './$types';
import { createPocketBaseClient } from '$lib/server/pocketbase';

type SpiritView = {
  id: string;
  name: string;
  brand: string;
  category: string;
  proof: number | null;
  notes: string;
  tags: string[];
  imageUrl: string;
};

type SpiritRecord = Record<string, unknown> & {
  id?: string;
  image?: string | string[];
};

function imagePathFromFilename(filename: string | undefined) {
  const trimmed = String(filename ?? '').trim();
  if (!trimmed) return '';
  return `/images/basic/${encodeURIComponent(trimmed)}`;
}

function firstImageFilename(value: unknown) {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    const first = value.find((entry) => typeof entry === 'string' && entry.trim());
    return typeof first === 'string' ? first.trim() : '';
  }
  return '';
}

function toSpiritView(
  record: SpiritRecord,
  resolveFileUrl: (record: SpiritRecord, filename: string) => string
): SpiritView {
  const imageFieldFilename = firstImageFilename(record.image);
  const imageFilename = String(record.image_filename ?? record.imageFilename ?? '').trim();
  const imageUrl =
    String(record.image_url ?? record.imageUrl ?? '').trim() ||
    (imageFieldFilename ? resolveFileUrl(record, imageFieldFilename) : '') ||
    imagePathFromFilename(imageFilename);

  return {
    id: String(record.id ?? ''),
    name: String(record.name ?? ''),
    brand: String(record.brand ?? ''),
    category: String(record.category ?? 'Uncategorized') || 'Uncategorized',
    proof: typeof record.proof === 'number' ? record.proof : null,
    notes: String(record.notes ?? ''),
    tags: Array.isArray(record.tags) ? record.tags.map((tag) => String(tag)) : [],
    imageUrl
  };
}

export const load: PageServerLoad = async () => {
  try {
    const pb = await createPocketBaseClient();
    const records = (await pb.collection('spirits').getFullList({
      sort: 'category,name'
    })) as SpiritRecord[];

    const spirits = records.map((record) => toSpiritView(record, (item, filename) => pb.files.getURL(item, filename)));

    const categories = Array.from(
      new Set(
        spirits
          .map((item) => item.category)
          .filter(Boolean)
      )
    );

    return {
      spirits,
      categories,
      loadError: ''
    };
  } catch (error) {
    return {
      spirits: [] as SpiritView[],
      categories: [] as string[],
      loadError: error instanceof Error ? error.message : 'Unable to load spirits.'
    };
  }
};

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

function imagePathFromFilename(filename: string | undefined) {
  const trimmed = String(filename ?? '').trim();
  if (!trimmed) return '';
  return `/images/basic/${encodeURIComponent(trimmed)}`;
}

function toSpiritView(record: Record<string, unknown>): SpiritView {
  const imageFilename = String(record.image_filename ?? record.imageFilename ?? '').trim();
  const imageUrl = String(record.image_url ?? record.imageUrl ?? '').trim() || imagePathFromFilename(imageFilename);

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
    const records = await pb.collection('spirits').getFullList({
      sort: 'category,name'
    });

    const spirits = records.map((record) => toSpiritView(record as Record<string, unknown>));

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

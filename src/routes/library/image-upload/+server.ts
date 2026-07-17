import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

import { createPocketBaseClient } from '$lib/server/pocketbase';

const allowedCollections = new Set(['cocktails', 'beer', 'wine', 'food', 'desserts', 'spirits']);

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) {
    return json({ message: 'You must be signed in to update an image.' }, { status: 401 });
  }

  const formData = await request.formData();
  const collectionId = String(formData.get('collectionId') ?? '').trim();
  const recordId = String(formData.get('recordId') ?? '').trim();
  const image = formData.get('image');

  if (!allowedCollections.has(collectionId)) {
    return json({ message: 'Invalid collection.' }, { status: 400 });
  }

  if (!recordId) {
    return json({ message: 'Record ID is required.' }, { status: 400 });
  }

  if (!(image instanceof File) || image.size === 0) {
    return json({ message: 'Please choose an image before saving.' }, { status: 400 });
  }

  if (!image.type.startsWith('image/')) {
    return json({ message: 'Only image files are allowed.' }, { status: 400 });
  }

  try {
    const pb = await createPocketBaseClient();
    const upload = new FormData();
    upload.set('image', image);
    const updatedRecord = (await pb.collection(collectionId).update(recordId, upload)) as Record<string, unknown> & {
      image?: string | string[];
    };

    const uploadedFilename = typeof updatedRecord.image === 'string'
      ? updatedRecord.image.trim()
      : Array.isArray(updatedRecord.image)
        ? String(updatedRecord.image.find((entry) => typeof entry === 'string' && entry.trim()) ?? '').trim()
        : '';

    const imageUrl = uploadedFilename ? pb.files.getURL(updatedRecord, uploadedFilename) : '';

    return json({ ok: true, imageUrl });
  } catch (error) {
    return json({ message: error instanceof Error ? error.message : 'Unable to update the image.' }, { status: 500 });
  }
};
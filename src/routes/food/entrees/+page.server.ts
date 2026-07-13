import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

import { createPocketBaseClient } from '$lib/server/pocketbase';

function normalizeRedirectTarget(requested: string, fallback: string) {
  if (!requested.startsWith('/')) return fallback;
  return requested;
}

export const actions: Actions = {
  uploadImage: async ({ request, locals, url }) => {
    if (!locals.user) {
      return fail(401, { action: 'uploadImage', message: 'You must be signed in to update food images.' });
    }

    const formData = await request.formData();
    const foodId = String(formData.get('foodId') ?? '').trim();
    const requestedRedirectTo = String(formData.get('redirectTo') ?? '').trim();
    const redirectTarget = normalizeRedirectTarget(requestedRedirectTo, url.pathname);
    const image = formData.get('image');

    if (!foodId) {
      return fail(400, { action: 'uploadImage', message: 'Food record ID is required.' });
    }

    if (!(image instanceof File) || image.size === 0) {
      return fail(400, { action: 'uploadImage', message: 'Please select an image file before saving.' });
    }

    if (!image.type.startsWith('image/')) {
      return fail(400, { action: 'uploadImage', message: 'Only image files are allowed.' });
    }

    try {
      const pb = await createPocketBaseClient();
      const upload = new FormData();
      upload.set('image', image);
      await pb.collection('food').update(foodId, upload);
    } catch (error) {
      return fail(500, {
        action: 'uploadImage',
        message: error instanceof Error ? error.message : 'Unable to update the food image.'
      });
    }

    throw redirect(303, redirectTarget);
  }
};

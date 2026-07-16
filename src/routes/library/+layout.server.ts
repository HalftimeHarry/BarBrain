import type { LayoutServerLoad } from './$types';
import { createPocketBaseClient } from '$lib/server/pocketbase';
import { ItemsController, ItemsProvider } from '../../lib/server/items-controller';

export const load: LayoutServerLoad = async ({ url }) => {
  const pb = await createPocketBaseClient();
  const provider = new ItemsProvider(pb);
  const controller = new ItemsController(provider, {
    debugEnabled: url.searchParams.get('debug') === '1'
  });

  return controller.load();
};
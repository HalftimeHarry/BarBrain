import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  if (url.searchParams.get('view') !== 'server') {
    return {};
  }

  const nextParams = new URLSearchParams(url.searchParams);
  const query = nextParams.toString();
  const target = `/desserts/flourless-chocolate-cake${query ? `?${query}` : ''}`;

  throw redirect(307, target);
};
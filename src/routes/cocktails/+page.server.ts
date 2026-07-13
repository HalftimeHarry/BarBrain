import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { DEFAULT_SERVICE_SHORTCUTS } from '$lib/mode/service-shortcuts';

export const load: PageServerLoad = async ({ url }) => {
  if (url.searchParams.get('view') !== 'server') {
    return {};
  }

  const nextParams = new URLSearchParams(url.searchParams);
  const query = nextParams.toString();
  const defaultPath = DEFAULT_SERVICE_SHORTCUTS[0]?.href ?? '/cocktails/pick-me-ups';
  const target = `${defaultPath}${query ? `?${query}` : ''}`;

  throw redirect(307, target);
};

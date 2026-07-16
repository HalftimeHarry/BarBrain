import { redirect, fail } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';

import { authProfileInputSchema, authRoleSchema } from '$lib/models/pocketbase/schemas';
import { createPocketBaseClient } from '$lib/server/pocketbase';
import { ItemsController, ItemsProvider } from '$lib/server/items-controller';
import { buildCocktailImageCandidates } from '$lib/cocktails/image-map';
import { buildBeerImageCandidates } from '$lib/beer/image-map';
import { buildWineImageCandidates } from '$lib/wine/image-map';
import { buildFoodImageCandidates } from '$lib/food/image-map';

const authDebugEnabled = env.AUTH_DEBUG === 'true' || dev;

function authDebug(event: string, details: Record<string, unknown>) {
  if (!authDebugEnabled) return;
  console.info(`[auth] ${event}`, details);
}

function normalizeImageKey(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildDessertImageCandidates(input: { id: string; name: string }) {
  const bases = [normalizeImageKey(input.id), normalizeImageKey(input.name)].filter(Boolean);
  const extensions = ['png', 'jpg', 'jpeg', 'webp'];
  return [...new Set(bases.flatMap((base) => extensions.map((ext) => `/images/desserts/${base}.${ext}`)))];
}

function buildSpiritsImageCandidates(input: { id: string; name: string }) {
  const bases = [normalizeImageKey(input.id), normalizeImageKey(input.name)].filter(Boolean);
  const extensions = ['png', 'jpg', 'jpeg', 'webp'];
  return [...new Set(bases.flatMap((base) => extensions.map((ext) => `/images/spirits/${base}.${ext}`)))];
}

function buildImageCandidatesForCollection(collectionId: string, input: { id: string; name: string }) {
  if (collectionId === 'cocktails') return buildCocktailImageCandidates(input);
  if (collectionId === 'beer') return buildBeerImageCandidates(input);
  if (collectionId === 'wine') return buildWineImageCandidates(input);
  if (collectionId === 'food') return buildFoodImageCandidates(input);
  if (collectionId === 'desserts') return buildDessertImageCandidates(input);
  if (collectionId === 'spirits') return buildSpiritsImageCandidates(input);
  return [];
}

export const load = ({ locals, url }) => {
  if (locals.user && !url.searchParams.get('view')) {
    const nextParams = new URLSearchParams(url.searchParams);
    nextParams.set('view', 'all');
    throw redirect(303, `/?${nextParams.toString()}`);
  }

  const basePayload = {
    user: locals.user,
    role: locals.role,
    canAccessImport: locals.canAccessImport,
    initialAuth:
      url.searchParams.get('auth') === 'register'
        ? ('register' as const)
        : url.searchParams.get('auth') === 'login'
          ? ('login' as const)
          : null,
    redirectTo: url.searchParams.get('redirectTo') ?? '/?view=all',
    notice: url.searchParams.get('notice') ?? ''
  };

  if (!locals.user) {
    return {
      ...basePayload,
      homeItems: []
    };
  }

  return createPocketBaseClient()
    .then((pb) => {
      const provider = new ItemsProvider(pb);
      const controller = new ItemsController(provider, {
        debugEnabled: false
      });

      return controller.load();
    })
    .then((libraryPayload) => {
      const homeItems = Object.entries(libraryPayload.libraryCollections).flatMap(([collectionId, items]) =>
        items.map((item) => ({
          id: item.id,
          name: item.name,
          meta: item.meta,
          description: item.description,
          imageUrl: item.imageUrl,
          imageCandidates: buildImageCandidatesForCollection(collectionId, { id: item.id, name: item.name }),
          source: item.source,
          href: `/library/${collectionId}?q=${encodeURIComponent(item.name)}`,
          editHref: `/library/${collectionId}?q=${encodeURIComponent(item.name)}&edit=${encodeURIComponent(item.id)}`,
          collectionId,
          collectionLabel: collectionId.charAt(0).toUpperCase() + collectionId.slice(1)
        }))
      );

      return {
        ...basePayload,
        homeItems
      };
    })
    .catch(() => ({
      ...basePayload,
      homeItems: []
    }));
};

export const actions = {
  login: async ({ request, locals, url, getClientAddress }) => {
    const formData = await request.formData();
    const email = String(formData.get('email') ?? '').trim();
    const password = String(formData.get('password') ?? '').trim();
    const redirectTo = String(formData.get('redirectTo') ?? url.searchParams.get('redirectTo') ?? '/?view=all');
    const requestId = crypto.randomUUID();
    const clientIp = getClientAddress();
    const userAgent = request.headers.get('user-agent') ?? 'unknown';

    authDebug('login.attempt', {
      requestId,
      email,
      redirectTo,
      clientIp,
      userAgent
    });

    if (!email || !password) {
      authDebug('login.validation_failed', { requestId, reason: 'missing_email_or_password', email, clientIp });
      return fail(400, { action: 'login', message: 'Email and password are required.' });
    }

    try {
      await locals.pb.collection('users').authWithPassword(email, password);
      authDebug('login.success', {
        requestId,
        email,
        userId: locals.pb.authStore.record?.id ?? null,
        redirectTo,
        clientIp
      });
    } catch (error) {
      authDebug('login.failed', {
        requestId,
        email,
        redirectTo,
        clientIp,
        message: error instanceof Error ? error.message : String(error)
      });
      return fail(400, { action: 'login', message: error instanceof Error ? error.message : 'Unable to log in.' });
    }

    throw redirect(303, redirectTo);
  },

  register: async ({ request, locals, url }) => {
    const formData = await request.formData();
    const email = String(formData.get('email') ?? '').trim();
    const password = String(formData.get('password') ?? '').trim();
    const name = String(formData.get('name') ?? '').trim();
    const redirectTo = String(formData.get('redirectTo') ?? url.searchParams.get('redirectTo') ?? '/?view=all');

    const profile = authProfileInputSchema.safeParse({ name, role: 'member' });

    if (!email || !password || !name) {
      return fail(400, { action: 'register', message: 'Name, email, and password are required.' });
    }

    if (!profile.success || !authRoleSchema.safeParse('member').success) {
      return fail(400, { action: 'register', message: 'Invalid account profile.' });
    }

    try {
      const createdUser = await locals.pb.collection('users').create({
        email,
        password,
        passwordConfirm: password,
        name,
        role: 'member',
        plan: 'free',
        billingStatus: 'inactive'
      });

      await locals.pb.collection('users').authWithPassword(email, password);

      const userId = String((createdUser as Record<string, unknown>).id ?? locals.pb.authStore.record?.id ?? '');
      if (userId) {
        try {
          await locals.pb.collection('user_profile').create({
            userId,
            name,
            role: 'member',
            canAccessImport: true,
            dashboardView: 'server',
            dashboardCustomSelection: [],
            plan: 'free',
            billingStatus: 'inactive'
          });
        } catch {
          // Do not block signup if the profile collection is not available yet.
        }
      }
    } catch (error) {
      return fail(400, { action: 'register', message: error instanceof Error ? error.message : 'Unable to create account.' });
    }

    throw redirect(303, redirectTo);
  },

  logout: async ({ locals }) => {
    locals.pb.authStore.clear();
    throw redirect(303, '/');
  }
};
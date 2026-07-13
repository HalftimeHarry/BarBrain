import type { Handle } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';

import { createPocketBaseRequestClient } from '$lib/server/pocketbase';
import type { AuthUserSession } from '$lib/server/auth';
import { ModeFactory } from '$lib/mode/mode-controller';

const authDebugEnabled = env.AUTH_DEBUG === 'true';

function authDebug(event: string, details: Record<string, unknown>) {
  if (!authDebugEnabled) return;
  console.info(`[auth] ${event}`, details);
}

export const handle: Handle = async ({ event, resolve }) => {
  const pb = await createPocketBaseRequestClient(event.request.headers.get('cookie') ?? '');
  const requestId = crypto.randomUUID();

  // Revalidate session tokens so deleted users don't remain "signed in" from stale cookies.
  if (pb.authStore.isValid) {
    try {
      await pb.collection('users').authRefresh();
      authDebug('session.refresh_ok', {
        requestId,
        userId: pb.authStore.record?.id ?? null,
        path: event.url.pathname
      });
    } catch {
      authDebug('session.refresh_failed_clear', {
        requestId,
        previousUserId: pb.authStore.record?.id ?? null,
        path: event.url.pathname
      });
      pb.authStore.clear();
    }
  }

  event.locals.pb = pb;
  event.locals.user = pb.authStore.isValid && pb.authStore.record
    ? ({
        id: pb.authStore.record.id,
        email: String((pb.authStore.record as Record<string, unknown>).email ?? ''),
        name: String((pb.authStore.record as Record<string, unknown>).name ?? 'Member'),
        role: String((pb.authStore.record as Record<string, unknown>).role ?? 'member')
      } as AuthUserSession)
    : null;
  event.locals.role = event.locals.user ? event.locals.user.role : null;
  event.locals.isPrivileged = ['owner', 'admin', 'manager'].includes(event.locals.role ?? '');
  event.locals.userProfile = null;
  event.locals.canAccessImport = false;

  if (event.locals.user) {
    try {
      const profile = await pb.collection('user_profile').getFirstListItem(`userId = "${event.locals.user.id}"`);
      const profileRecord = profile as Record<string, unknown>;
      const dashboardCustomSelection = Array.isArray(profileRecord.dashboardCustomSelection)
        ? profileRecord.dashboardCustomSelection.filter((item): item is string => typeof item === 'string')
        : [];
      event.locals.userProfile = {
        id: String(profile.id),
        userId: String(profileRecord.userId ?? ''),
        canAccessImport: Boolean(profileRecord.canAccessImport),
        dashboardView: ModeFactory.normalize(profileRecord.dashboardView),
        dashboardCustomSelection
      };
    } catch {
      event.locals.userProfile = null;
    }

    event.locals.canAccessImport = event.locals.isPrivileged || (event.locals.userProfile?.canAccessImport ?? true);
  }

  const response = await resolve(event);

  response.headers.append(
    'set-cookie',
    pb.authStore.exportToCookie({
      secure: !dev,
      sameSite: 'lax',
      httpOnly: true,
      path: '/'
    })
  );

  return response;
};
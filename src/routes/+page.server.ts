import { redirect, fail } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';

import { authProfileInputSchema, authRoleSchema } from '$lib/models/pocketbase/schemas';

const authDebugEnabled = env.AUTH_DEBUG === 'true' || dev;

function authDebug(event: string, details: Record<string, unknown>) {
  if (!authDebugEnabled) return;
  console.info(`[auth] ${event}`, details);
}

export const load = ({ locals, url }) => {
  if (locals.user) {
    throw redirect(303, '/dashboard?view=server');
  }

  return {
    user: locals.user,
    role: locals.role,
    initialAuth:
      url.searchParams.get('auth') === 'register'
        ? ('register' as const)
        : url.searchParams.get('auth') === 'login'
          ? ('login' as const)
          : null,
    redirectTo: url.searchParams.get('redirectTo') ?? '/dashboard?view=server',
    notice: url.searchParams.get('notice') ?? ''
  };
};

export const actions = {
  login: async ({ request, locals, url, getClientAddress }) => {
    const formData = await request.formData();
    const email = String(formData.get('email') ?? '').trim();
    const password = String(formData.get('password') ?? '').trim();
    const redirectTo = String(formData.get('redirectTo') ?? url.searchParams.get('redirectTo') ?? '/dashboard?view=server');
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
    const redirectTo = String(formData.get('redirectTo') ?? url.searchParams.get('redirectTo') ?? '/dashboard?view=server');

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
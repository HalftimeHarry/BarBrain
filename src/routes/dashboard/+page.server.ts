import { fail, redirect } from '@sveltejs/kit';

import { catalogNavigation } from '$lib/navigation';
import { dashboardViewSchema, type DashboardView } from '$lib/models/pocketbase/schemas';
import { ModeFactory, ModeUrlController } from '$lib/mode/mode-controller';

const catalogNavigationHrefs = new Set(catalogNavigation.map((item) => item.href));

function normalizeDashboardSelection(values: FormDataEntryValue[]) {
  return [...new Set(values.map((value) => String(value).trim()).filter((value) => catalogNavigationHrefs.has(value)))];
}

async function saveDashboardProfile(
  locals: App.Locals,
  dashboardView: DashboardView,
  dashboardCustomSelection: string[]
) {
  const payload = {
    userId: String(locals.user?.id ?? ''),
    name: String(locals.user?.name ?? 'Member'),
    role: String(locals.role ?? 'member'),
    canAccessImport: Boolean(locals.canAccessImport),
    dashboardView,
    dashboardCustomSelection
  };

  if (!payload.userId) {
    throw new Error('Signed-in user profile is unavailable.');
  }

  if (locals.userProfile) {
    await locals.pb.collection('user_profile').update(locals.userProfile.id, payload);
    return;
  }

  await locals.pb.collection('user_profile').create(payload);
}

export const load = async ({ locals, url }) => {
  if (!locals.user) {
    throw redirect(303, `/?auth=login&redirectTo=${encodeURIComponent(url.pathname)}`);
  }

  const requestedViewRaw = url.searchParams.get('view');
  const requestedViewParam = requestedViewRaw ? ModeFactory.normalize(requestedViewRaw) : null;
  const requestedView = requestedViewParam && dashboardViewSchema.safeParse(requestedViewParam).success
    ? (requestedViewParam as DashboardView)
    : null;
  const maintainView = url.searchParams.get('maintain') === '1';
  const profileDashboardViewRaw = locals.userProfile?.dashboardView;
  const profileDashboardView = profileDashboardViewRaw ? ModeFactory.normalize(profileDashboardViewRaw) : null;
  const dashboardView = profileDashboardView && dashboardViewSchema.safeParse(profileDashboardView).success
    ? (profileDashboardView as DashboardView)
    : 'overall';
  const activeView = requestedView ?? dashboardView;

  if (maintainView && requestedView && requestedView !== dashboardView) {
    await saveDashboardProfile(locals, requestedView, locals.userProfile?.dashboardCustomSelection ?? []);
  }

  return {
    user: locals.user,
    role: locals.role,
    canAccessImport: locals.canAccessImport,
    dashboardView: activeView,
    maintainView,
    dashboardCustomSelection: locals.userProfile?.dashboardCustomSelection ?? []
  };
};

export const actions = {
  setView: async ({ request, locals }) => {
    if (!locals.user) {
      return fail(401, { action: 'setView', message: 'You must be signed in.' });
    }

    const formData = await request.formData();
    const requestedView = String(formData.get('view') ?? '').trim();
    const requestedRedirectTo = String(formData.get('redirectTo') ?? '/dashboard').trim();
    const parsedView = dashboardViewSchema.safeParse(requestedView);

    if (!parsedView.success) {
      return fail(400, { action: 'setView', message: 'Choose a valid dashboard view.' });
    }

    try {
      await saveDashboardProfile(locals, parsedView.data, locals.userProfile?.dashboardCustomSelection ?? []);
    } catch (error) {
      return fail(500, { action: 'setView', message: error instanceof Error ? error.message : 'Unable to save dashboard view.' });
    }

    const redirectTo = ModeUrlController.applyView(requestedRedirectTo, parsedView.data, '/dashboard');
    throw redirect(303, redirectTo);
  },

  saveCustom: async ({ request, locals }) => {
    if (!locals.user) {
      return fail(401, { action: 'saveCustom', message: 'You must be signed in.' });
    }

    const formData = await request.formData();
    const customSelection = normalizeDashboardSelection(formData.getAll('customItem'));

    try {
      await saveDashboardProfile(locals, 'custom', customSelection);
    } catch (error) {
      return fail(500, { action: 'saveCustom', message: error instanceof Error ? error.message : 'Unable to save custom dashboard layout.' });
    }

    throw redirect(303, '/dashboard?view=custom');
  }
};

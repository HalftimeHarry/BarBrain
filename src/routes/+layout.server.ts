import { ModeFactory } from '$lib/mode/mode-controller';

const DASHBOARD_VIEWS = new Set(ModeFactory.MODES);

export const load = ({ locals, url }) => {
  const requestedViewRaw = url.searchParams.get('view');
  const requestedView = requestedViewRaw ? ModeFactory.normalize(requestedViewRaw) : null;
  const profileViewRaw = locals.userProfile?.dashboardView;
  const profileView = profileViewRaw ? ModeFactory.normalize(profileViewRaw) : null;
  const dashboardView = requestedView && DASHBOARD_VIEWS.has(requestedView)
    ? requestedView
    : profileView && DASHBOARD_VIEWS.has(profileView)
      ? profileView
      : 'overall';

  return {
    user: locals.user,
    role: locals.role,
    isPrivileged: locals.isPrivileged,
    canAccessImport: locals.canAccessImport,
    dashboardView,
    dashboardCustomSelection: locals.userProfile?.dashboardCustomSelection ?? []
  };
};
const DASHBOARD_VIEWS = new Set(['overall', 'server', 'quick', 'custom']);

function normalizeDashboardView(value: string) {
  if (value === 'floor') return 'server';
  if (value === 'service') return 'quick';
  return value;
}

export const load = ({ locals, url }) => {
  const requestedView = normalizeDashboardView(String(url.searchParams.get('view') ?? ''));
  const profileView = normalizeDashboardView(String(locals.userProfile?.dashboardView ?? ''));
  const dashboardView = DASHBOARD_VIEWS.has(requestedView)
    ? requestedView
    : DASHBOARD_VIEWS.has(profileView)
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
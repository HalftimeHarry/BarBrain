import { redirect } from '@sveltejs/kit';

export const load = ({ locals, url }) => {
  const isImportRoute = url.pathname === '/admin/import' || url.pathname.startsWith('/admin/import/');

  if (!locals.user) {
    throw redirect(303, `/?auth=login&redirectTo=${encodeURIComponent(url.pathname)}`);
  }

  if (isImportRoute && !locals.canAccessImport) {
    throw redirect(303, `/?auth=login&redirectTo=${encodeURIComponent(url.pathname)}&notice=import_access_required`);
  }

  if (isImportRoute) {
    return {
      user: locals.user,
      role: locals.role,
      canAccessImport: locals.canAccessImport
    };
  }

  if (!locals.isPrivileged) {
    throw redirect(303, `/?auth=login&redirectTo=${encodeURIComponent(url.pathname)}&notice=admin_access_required`);
  }

  return {
    user: locals.user,
    role: locals.role
  };
};
export const load = ({ locals }) => ({
  user: locals.user,
  role: locals.role,
  isPrivileged: locals.isPrivileged,
  canAccessImport: locals.canAccessImport
});
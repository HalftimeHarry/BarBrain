import type { RequestEvent } from '@sveltejs/kit';

import { authRoleSchema, authProfileInputSchema, type AuthRole } from '$lib/models/pocketbase/schemas';
import { createPocketBaseRequestClient } from './pocketbase';

export type AuthUserSession = {
  id: string;
  email: string;
  name: string;
  role: AuthRole;
  plan?: string;
  billingStatus?: string;
};

export const privilegedRoles = new Set<AuthRole>(['owner', 'admin', 'manager']);

export function isPrivilegedRole(role: string | null | undefined): role is AuthRole {
  return role ? privilegedRoles.has(role as AuthRole) : false;
}

export async function getPocketBaseSession(event: RequestEvent) {
  const client = await createPocketBaseRequestClient(event.request.headers.get('cookie') ?? '');

  if (!client.authStore.isValid || !client.authStore.record) {
    return { client, user: null as AuthUserSession | null };
  }

  const record = client.authStore.record as Record<string, unknown>;
  const parsedProfile = authProfileInputSchema.safeParse({
    name: String(record.name ?? ''),
    role: String(record.role ?? 'member'),
    plan: record.plan ? String(record.plan) : undefined,
    billingStatus: record.billingStatus ? String(record.billingStatus) : undefined
  });

  const role = authRoleSchema.safeParse(record.role).success ? (record.role as AuthRole) : 'member';

  return {
    client,
    user: {
      id: client.authStore.record.id,
      email: String(record.email ?? ''),
      name: parsedProfile.success ? parsedProfile.data.name : String(record.name ?? 'Member'),
      role,
      plan: parsedProfile.success ? parsedProfile.data.plan : undefined,
      billingStatus: parsedProfile.success ? parsedProfile.data.billingStatus : undefined
    }
  };
}
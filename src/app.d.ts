import type PocketBase from 'pocketbase';

import type { AuthRole, DashboardView } from '$lib/models/pocketbase/schemas';
import type { AuthUserSession } from '$lib/server/auth';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

declare global {
  namespace App {
    interface Locals {
      pb: PocketBase;
      user: AuthUserSession | null;
      role: AuthRole | null;
      isPrivileged: boolean;
      userProfile: {
        id: string;
        userId: string;
        canAccessImport: boolean;
        dashboardView: DashboardView;
        dashboardCustomSelection: string[];
      } | null;
      canAccessImport: boolean;
    }
  }
}

export {};

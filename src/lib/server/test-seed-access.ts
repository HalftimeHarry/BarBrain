import { env } from '$env/dynamic/private';

const superuserRoles = ['owner', 'admin'] as const;
const configuredAdminEmail = String(env.POCKETBASE_ADMIN_EMAIL ?? '').trim().toLowerCase();
const configuredAdminPassword = String(env.POCKETBASE_ADMIN_PASSWORD ?? '').trim();
const testSeedDebugEnabled = env.TEST_SEED_DEBUG === 'true' || env.AUTH_DEBUG === 'true';
const configuredSuperuserEmails = new Set(
  String(env.TEST_SEED_SUPERUSER_EMAILS ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean)
);

export type TestSeedAccessResult = {
  allowed: boolean;
  reason: string;
  debug?: {
    enabled: boolean;
    role: string | null;
    userEmail: string | null;
    normalizedEmail: string;
    roleAllowed: boolean;
    adminEmailConfigured: boolean;
    adminPasswordConfigured: boolean;
    adminEmailAllowed: boolean;
    allowlistCount: number;
    envEmailAllowed: boolean;
  };
};

export function describeTestSeedAccess(role: string | null, userEmail: string | null | undefined): TestSeedAccessResult {
  const normalizedEmail = (userEmail ?? '').trim().toLowerCase();
  const roleAllowed = Boolean(role && (superuserRoles as readonly string[]).includes(role));
  const adminEmailAllowed = Boolean(
    normalizedEmail &&
      configuredAdminEmail &&
      configuredAdminPassword &&
      normalizedEmail === configuredAdminEmail
  );
  const envEmailAllowed = Boolean(normalizedEmail && configuredSuperuserEmails.has(normalizedEmail));
  const allowed = roleAllowed || adminEmailAllowed || envEmailAllowed;

  let reason = 'Only superusers can perform this action.';
  if (!allowed && !normalizedEmail) {
    reason = 'Sign in first to use superuser test controls.';
  } else if (!allowed && !configuredAdminPassword && configuredSuperuserEmails.size === 0) {
    reason = 'Set POCKETBASE_ADMIN_PASSWORD or TEST_SEED_SUPERUSER_EMAILS in .env to enable this user.';
  }

  const result: TestSeedAccessResult = {
    allowed,
    reason
  };

  if (testSeedDebugEnabled) {
    result.debug = {
      enabled: true,
      role,
      userEmail: userEmail ?? null,
      normalizedEmail,
      roleAllowed,
      adminEmailConfigured: Boolean(configuredAdminEmail),
      adminPasswordConfigured: Boolean(configuredAdminPassword),
      adminEmailAllowed,
      allowlistCount: configuredSuperuserEmails.size,
      envEmailAllowed
    };
  }

  return result;
}

export function canRunTestSeedActions(role: string | null, userEmail: string | null | undefined) {
  return describeTestSeedAccess(role, userEmail).allowed;
}
